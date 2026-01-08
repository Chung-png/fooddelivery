import { auth } from "@/auth";
import DeliveryBoyDashBoard from "./DeliveryBoyDashboard";
import Order from "@/models/order.model";

const DeliveryBoy = async () => {
    const session = await auth();
    const deliveryBoyId = session?.user?.id;
    const orders = await Order.find({ assignedDeliveryBoy: deliveryBoyId, deliveryOtpVerification: true });

    const today = new Date().toDateString();
    const todayOrders = orders.filter((o) => new Date(o.deliveredAt).toDateString() === today).length;
    const todaysEarning = todayOrders * 40;
    return (
        <>
            <DeliveryBoyDashBoard earning={todaysEarning} />
        </>
    );
};

export default DeliveryBoy;
