import { auth } from "@/auth";
import connectDb from "@/lib/db";
import uploadOnCloudinary from "@/lib/cloudinary";
import Grocery from "@/models/grocery.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb();
        const session = await auth();
        if (session?.user?.role !== "admin") {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const formData = await req.formData();

        const groceryId = formData.get("groceryId");
        if (!groceryId || typeof groceryId !== "string") {
            return NextResponse.json({ message: "Missing groceryId" }, { status: 400 });
        }

        const name = formData.get("name")?.toString();
        const category = formData.get("category")?.toString();
        const unit = formData.get("unit")?.toString();
        const price = formData.get("price")?.toString();
        const file = formData.get("image") as Blob | null;

        if (!name || !category || !unit || !price) {
            return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
        }

        const updateData: any = {
            name,
            category,
            unit,
            price,
        };

        if (file && file.size > 0) {
            const imageUrl = await uploadOnCloudinary(file);
            updateData.image = imageUrl;
        }

        const updatedGrocery = await Grocery.findByIdAndUpdate(groceryId, updateData, { new: true });

        if (!updatedGrocery) {
            return NextResponse.json({ message: "Grocery not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "update grocery successfully" }, { status: 200 });
    } catch (error) {
        console.error("EDIT GROCERY ERROR:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
