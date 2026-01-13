"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Loader2, Package, Pencil, Search, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { IGrocery } from "@/models/grocery.model";
import Image from "next/image";
const ViewGrocery = () => {
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [filtered, setFiltered] = useState<IGrocery[]>();
    const [groceries, setGroceries] = useState<IGrocery[]>();
    const [editing, setEditing] = useState<IGrocery | null>(null);
    const [backendImage, setBackendImage] = useState<Blob | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const categories = [
        "Fruits & Vegetables",
        "Dairy& Eggs",
        "Rice, Atta & Grains",
        "Snacks & Biscuits",
        "Spices & Masalas",
        "Beverages & Drinks",
        "Personal Care",
        "Household Essentials",
        "Instant & Packaged Food",
        "Baby & Pet Care",
    ];
    const units = ["kg", "g", "liter", "ml", "piece", "pack"];

    useEffect(() => {
        const getGroceries = async () => {
            try {
                const result = await axios.get("/api/admin/get-groceries");
                setGroceries(result.data);
                setFiltered(result.data);
            } catch (error) {
                console.log(error);
            }
        };
        getGroceries();
    }, []);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setBackendImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleEdit = async () => {
        setLoading(true);
        if (!editing) return;
        try {
            const formData = new FormData();
            formData.append("groceryId", editing?._id?.toString());
            formData.append("name", editing.name);
            formData.append("category", editing.category);
            formData.append("price", editing.price);
            formData.append("unit", editing.unit);
            if (backendImage) {
                formData.append("image", backendImage);
            }
            const result = await axios.post("/api/admin/edit-grocery", formData);
            setLoading(false);
            window.location.reload();
        } catch (error) {
            console.log(error);
        }
    };

    const handleDelete = async () => {
        setDeleteLoading(true);

        if (!editing) return;
        try {
            const result = await axios.post("/api/admin/delete-grocery", { groceryId: editing._id });
            setDeleteLoading(false);

            window.location.reload();
        } catch (error) {
            console.log(error);
        }
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        const q = search.toLowerCase();
        setFiltered(groceries?.filter((g) => g.name.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)));
    };
    return (
        <div className="pt-4 w-[95%] md:w-[85%] mx-auto pb-20">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 text-center sm:text-left"
            >
                <button
                    onClick={() => router.back()}
                    className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-green-200 text-green-700 font-semibold px-4 py-2 rounded-full transition w-full sm:w-auto"
                >
                    <ArrowLeft size={18} />
                    <span>Back</span>
                </button>
                <h1 className="text-2xl md:text-3xl font-extrabold text-green-700 flex items-center justify-center gap-2">
                    <Package size={28} className="text-green-600" />
                    <span>Manage Groceries</span>
                </h1>
            </motion.div>

            <motion.form
                onSubmit={handleSearch}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex items-center bg-white border border-gray-200 rounded-full px-5 py-3 shadow-sm mb-10 hover:shadow-lg transition-all max-w-lg mx-auto w-full"
            >
                <Search className="text-gray-500 w-5 h-5 mr-2" />
                <input
                    type="text"
                    className="w-full outline-none text-gray-700 placeholder-gray-400"
                    placeholder="Search by name..."
                    onChange={(e) => setSearch(e.target.value)}
                    value={search}
                />
            </motion.form>
            <div className="space-y-4">
                {filtered?.map((g, i) => (
                    <motion.div
                        key={i}
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 100 }}
                        className="bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 transition-all"
                    >
                        <div className="relative w-full sm:w-44 aspect-square rounded-xl overflow-hidden border border-gray-200">
                            <Image
                                src={g.image}
                                alt={g.name}
                                fill
                                className="object-cover hover:scale-110 transition-transform duration-500"
                            />
                        </div>
                        <div className="flex-1 flex flex-col justify-between w-full">
                            <div>
                                <h3 className="font-semibold text-gray-800 text-lg truncate">{g.name}</h3>
                                <p className="text-gray-500 text-sm capitalize">{g.category}</p>
                            </div>

                            <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <p className="text-green-700 font-bold text-lg">
                                    {g.price} / <span className="text-gray-500 text-sm font-medium ml-1">{g.unit}</span>
                                </p>
                                <button
                                    onClick={() => {
                                        setEditing(g);
                                        setBackendImage(null);
                                        setImagePreview(g.image);
                                    }}
                                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-green-700 transition-all"
                                >
                                    <Pencil size={15} />
                                    Edit
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
            <AnimatePresence>
                {editing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 backdrop-blur-sm px-4"
                    >
                        <motion.div
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 40, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-7 relative"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-2xl font-bold text-green-700">Edit Grocery</h2>
                                <button onClick={() => setEditing(null)} className="text-gray-600 hover:text-red-600">
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="relative aspect-square w-full rounded-lg overflow-hidden mb-4  border border-gray-200 group">
                                {imagePreview && (
                                    <Image src={imagePreview} alt={editing.name} fill className="object-cover" />
                                )}
                                <label
                                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                                    htmlFor="imageUpload"
                                >
                                    <Upload size={28} className="text-green-500" />
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    id="imageUpload"
                                    onChange={handleImageUpload}
                                />
                            </div>
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="Enter Grocery Name"
                                    value={editing.name}
                                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                                />
                                <select
                                    value={editing.category}
                                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-green-500 outline-none bg-white"
                                >
                                    {categories.map((c, i) => (
                                        <option value={c} key={i}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="Enter Price"
                                    value={editing.price}
                                    onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                                />
                                <select
                                    value={editing.unit}
                                    onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-green-500 outline-none bg-white"
                                >
                                    {units.map((u, i) => (
                                        <option value={u} key={i}>
                                            {u}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    className="px-4 py-2 rounded-lg bg-green-600 text-white flex items-center justify-center gap-2 hover:bg-green-700 transition-all relative min-w-[130px]"
                                    onClick={handleEdit}
                                    disabled={loading}
                                >
                                    <span className={loading ? "opacity-0" : "opacity-100"}>Edit Grocery</span>

                                    {loading && <Loader2 size={16} className="animate-spin absolute" />}
                                </button>

                                <button
                                    className="px-4 py-2 rounded-lg bg-red-600 text-white flex items-center justify-center gap-2 hover:bg-red-700 transition-all relative min-w-[140px]"
                                    onClick={handleDelete}
                                    disabled={deleteLoading}
                                >
                                    <span className={deleteLoading ? "opacity-0" : "opacity-100"}>Delete Grocery</span>

                                    {deleteLoading && <Loader2 size={16} className="animate-spin absolute" />}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ViewGrocery;
