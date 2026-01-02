import connectDb from "@/lib/db";
import emitEventHandler from "@/lib/emitEventHandler";
import Order from "@/models/order.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb();
        const { userId, items, paymentMethod, totalAmount, address } = await req.json();
        if (!items || !userId || !paymentMethod || !totalAmount || !address) {
            return NextResponse.json({ message: "please send all credentials" }, { status: 400 });
        }
        if (!Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ message: "items is empty" }, { status: 400 });
        }

        for (const item of items) {
            if (!item.name || !item.price || !item.unit || !item.quantity) {
                return NextResponse.json({ message: "invalid item data" }, { status: 400 });
            }
        }
        if (!address.fullName || !address.mobile || !address.city || !address.state || !address.fullAddress) {
            return NextResponse.json({ message: "please send all credentials" }, { status: 400 });
        }
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json({ message: "user not found" }, { status: 400 });
        }
        const newOrder = await Order.create({
            user: userId,
            items,
            paymentMethod,
            totalAmount,
            address,
        });

        await emitEventHandler("new-order", newOrder);

        return NextResponse.json(newOrder, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "internal server error" }, { status: 500 });
    }
}
