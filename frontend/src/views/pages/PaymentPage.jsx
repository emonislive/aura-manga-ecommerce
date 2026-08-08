import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { useCart } from "../components/Context/CartContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../services/api";
import {
    Wallet,
    ArrowLeft,
    ShieldCheck,
    Truck,
    User as UserIcon,
    Phone as PhoneIcon,
    Store,
    Home,
    CheckCircle2,
    RefreshCw,
    Copy,
    Check,
    Tag,
    CreditCard,
    Smartphone,
    Flame,
    Rocket,
    Banknote,
    MapPin,
    ShoppingBag
} from "lucide-react";

const BANGLADESH_CITIES = [
    "Dhaka",
    "Chittagong",
    "Sylhet",
    "Rajshahi",
    "Khulna",
    "Barisal",
    "Rangpur",
    "Mymensingh",
    "Comilla",
    "Gazipur",
    "Narayanganj"
];

export default function PaymentPage() {
    const { items, subtotal, clearCart } = useCart();
    const { addToast } = useToast();
    const navigate = useNavigate();

    // Delivery charges: Inside Dhaka = 80 TK, Outside = 120 TK
    const DELIVERY_INSIDE_DHAKA = 80;
    const DELIVERY_OUTSIDE_DHAKA = 120;
    const FREE_SHIP_THRESHOLD = 5000;

    // State
    const [selectedCity, setSelectedCity] = useState("Dhaka");
    const [zone, setZone] = useState("dhaka"); // 'dhaka' | 'outside'
    const [pickupOption, setPickupOption] = useState("home"); // 'home' | 'shop'
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Customer details
    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");

    // Inline form validation
    const [formErrors, setFormErrors] = useState({});

    // Coupon Code State
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount_amount, message }
    const [couponError, setCouponError] = useState("");
    const [applyingCoupon, setApplyingCoupon] = useState(false);

    // Payment Method: 'bkash' | 'nagad' | 'rocket' | 'cod'
    const [paymentMethod, setPaymentMethod] = useState("nagad");
    const [senderAccount, setSenderAccount] = useState("");
    const [transactionId, setTransactionId] = useState("");
    const [copiedAccount, setCopiedAccount] = useState(false);

    // Mobile Banking Merchant Accounts
    const MOBILE_ACCOUNTS = {
        bkash: { name: "bKash", type: "AGENT", account: "01783920192", action: "CASH OUT" },
        nagad: { name: "Nagad", type: "AGENT", account: "01893768900", action: "CASH OUT" },
        rocket: { name: "Rocket", type: "Personal", account: "019775772705", action: "Send Money" },
    };

    const handleCityChange = (city) => {
        setSelectedCity(city);
        if (["Dhaka", "Gazipur", "Narayanganj"].includes(city)) {
            setZone("dhaka");
        } else {
            setZone("outside");
        }
    };

    // Calculate delivery charge
    const deliveryCharge = useMemo(() => {
        if (pickupOption === "shop") return 0;
        if (subtotal >= FREE_SHIP_THRESHOLD) return 0;
        return zone === "dhaka" ? DELIVERY_INSIDE_DHAKA : DELIVERY_OUTSIDE_DHAKA;
    }, [pickupOption, zone, subtotal]);

    const discountAmount = appliedCoupon ? appliedCoupon.discount_amount : 0;
    const grandTotal = useMemo(() => {
        return Math.max(0, subtotal - discountAmount) + deliveryCharge;
    }, [subtotal, discountAmount, deliveryCharge]);

    // Handle Coupon Application
    const handleApplyCoupon = async (e) => {
        e?.preventDefault();
        setCouponError("");
        if (!couponInput.trim()) {
            setCouponError("Please enter a coupon code.");
            return;
        }

        try {
            setApplyingCoupon(true);
            const res = await api.applyCoupon(couponInput.trim(), subtotal);
            setAppliedCoupon(res);
            setCouponInput("");
        } catch (err) {
            setCouponError(err.message || "Invalid coupon code.");
        } finally {
            setApplyingCoupon(false);
        }
    };

    const handleCopyAccount = (accountNum) => {
        navigator.clipboard.writeText(accountNum);
        setCopiedAccount(true);
        setTimeout(() => setCopiedAccount(false), 2000);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        if (!customerName.trim()) errors.name = "Please enter your name.";
        if (!phone.trim()) errors.phone = "Please enter your phone number.";
        else if (!/^01[3-9]\d{8}$/.test(phone.trim())) errors.phone = "Enter a valid 11-digit BD number (e.g. 017XXXXXXXX).";
        if (pickupOption === "home" && !address.trim()) errors.address = "Please enter full delivery address.";
        if (items.length === 0) errors.cart = "Your cart is empty.";

        if (paymentMethod !== "cod") {
            if (!senderAccount.trim()) errors.sender = `Please enter your ${paymentMethod.toUpperCase()} account number.`;
            else if (!/^01[3-9]\d{8}$/.test(senderAccount.trim())) errors.sender = `Enter a valid 11-digit ${paymentMethod.toUpperCase()} sender number.`;
            if (!transactionId.trim()) errors.transaction = `Please enter your ${paymentMethod.toUpperCase()} Transaction ID (Trx ID).`;
        }

        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            addToast({ title: "CHECKOUT INCOMPLETE", message: "Please fix the highlighted fields below.", type: "error" });
            return;
        }

        setIsSubmitting(true);

        const orderPayload = {
            total_amount: grandTotal,
            shipping_address: pickupOption === "home"
                ? `${customerName} (${phone}) - ${address}, ${selectedCity}`
                : `${customerName} (${phone}) - Store Pickup (${selectedCity})`,
            city: selectedCity,
            payment_method: paymentMethod === "cod" ? "Cash on Delivery" : paymentMethod.toUpperCase(),
            sender_account: paymentMethod !== "cod" ? senderAccount.trim() : null,
            transaction_id: paymentMethod !== "cod" ? transactionId.trim() : null,
            coupon_code: appliedCoupon ? appliedCoupon.code : null,
            discount_amount: discountAmount,
            items: items.map(({ id, qty, price, selectedColor }) => ({
                product_id: Number(id),
                quantity: Number(qty || 1),
                unit_price: Number(price),
                selected_color: selectedColor || null,
            })),
        };

        try {
            const createdOrder = await api.createOrder(orderPayload);
            clearCart();
            addToast({
                title: "ORDER PLACED SUCCESSFULLY",
                message: `Order #${createdOrder.id || Math.floor(Math.random()*10000)} placed! Total: ৳${grandTotal.toFixed(0)} BDT`,
                type: "cart",
                actionLabel: "View Order Details",
                onAction: () => navigate("/orders"),
            });
            navigate("/orders");
        } catch (err) {
            console.error("Order Placement Error", err);
            addToast({
                title: "ORDER FAILED",
                message: err.message || "Failed to place order. Please check server connection.",
                type: "error",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const activeAccountInfo = MOBILE_ACCOUNTS[paymentMethod];

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans transition-colors duration-500">
                <TopNavbar />
                <main className="pt-32 pb-20 px-6 max-w-md mx-auto text-center space-y-6 flex-grow flex flex-col justify-center items-center">
                    <ShoppingBag className="w-12 h-12 text-amber-600 dark:text-amber-300 mx-auto stroke-[1.2]" />
                    <h2 className="text-2xl font-serif font-bold">Your Bag is Empty</h2>
                    <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">Please add items from our catalog to proceed with checkout and payment.</p>
                    <Link to="/list" className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl inline-block shadow-lg">
                        Browse Product Catalog
                    </Link>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
            <TopNavbar />

            <main className="pt-28 pb-20 max-w-[1350px] mx-auto px-4 sm:px-6">
                {/* Title & Back Link */}
                <div className="mb-8 flex items-center justify-between border-b border-stone-200 dark:border-zinc-900 pb-6">
                    <div>
                        <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                            CHECKOUT & PAYMENT
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-100">Checkout & Delivery Details</h1>
                    </div>
                    <Link
                        to="/list"
                        className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 border border-stone-300 dark:border-zinc-800 bg-stone-100 dark:bg-zinc-900 hover:bg-zinc-900 hover:text-zinc-100 dark:hover:bg-zinc-100 dark:hover:text-zinc-950 text-xs font-mono font-bold transition shadow-sm"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Shopping
                    </Link>
                </div>

                <form onSubmit={handleFormSubmit}>
                    <div className="grid lg:grid-cols-3 gap-8 items-start">
                        
                        {/* Left Form Section */}
                        <section className="lg:col-span-2 space-y-6">

                            {/* Customer Info Card */}
                            <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/60 p-6 backdrop-blur-xl space-y-4 shadow-xl">
                                <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">1. Customer Information</h2>
                                
                                <div className="grid sm:grid-cols-2 gap-4 text-xs font-mono">
                                    <div>
                                        <label className="block text-zinc-500 uppercase mb-1 font-semibold">Customer Full Name</label>
                                        <div className="relative">
                                            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g., Tanvir Ahmed"
                                                value={customerName}
                                                onChange={(e) => { setCustomerName(e.target.value); if (formErrors.name) setFormErrors((p) => ({ ...p, name: "" })); }}
                                                className={`w-full bg-stone-200 dark:bg-zinc-950 border rounded-xl pl-10 pr-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all ${
                                                    formErrors.name
                                                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                                                        : "border-stone-300 dark:border-zinc-800 focus:border-amber-500 focus:ring-amber-500/30"
                                                }`}
                                            />
                                        </div>
                                        {formErrors.name && <p className="text-red-500 text-[10px] font-bold mt-1">{formErrors.name}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-zinc-500 uppercase mb-1 font-semibold">Phone Number (Digits Only)</label>
                                        <div className="relative">
                                            <PhoneIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                                            <input
                                                type="tel"
                                                pattern="[0-9]*"
                                                required
                                                placeholder="017XXXXXXXX"
                                                value={phone}
                                                onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "")); if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: "" })); }}
                                                className={`w-full bg-stone-200 dark:bg-zinc-950 border rounded-xl pl-10 pr-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all font-mono ${
                                                    formErrors.phone
                                                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                                                        : "border-stone-300 dark:border-zinc-800 focus:border-amber-500 focus:ring-amber-500/30"
                                                }`}
                                            />
                                        </div>
                                        {formErrors.phone && <p className="text-red-500 text-[10px] font-bold mt-1">{formErrors.phone}</p>}
                                    </div>
                                </div>

                                {/* Select City (Bangladesh Cities) */}
                                <div className="text-xs font-mono pt-2">
                                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">Select City (Bangladesh)</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                                        <select
                                            value={selectedCity}
                                            onChange={(e) => handleCityChange(e.target.value)}
                                            className="w-full bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-zinc-900 dark:text-zinc-100 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                                        >
                                            {BANGLADESH_CITIES.map((c) => (
                                                <option key={c} value={c} className="bg-stone-100 dark:bg-zinc-900">
                                                    {c} {["Dhaka", "Gazipur", "Narayanganj"].includes(c) ? "(Inside Dhaka Zone - 80 TK)" : "(Outside Dhaka Zone - 120 TK)"}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Delivery Option Card */}
                            <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/60 p-6 backdrop-blur-xl space-y-4 shadow-xl">
                                <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">2. Fulfilment & Shipping Zone</h2>
                                
                                <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
                                    <button
                                        type="button"
                                        onClick={() => setPickupOption("home")}
                                        className={`py-3.5 rounded-xl border px-4 flex items-center justify-center gap-2 font-bold transition ${
                                            pickupOption === "home"
                                                ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 border-transparent shadow-lg"
                                                : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300"
                                        }`}
                                    >
                                        <Home className="h-4 w-4" />
                                        Home Delivery
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPickupOption("shop")}
                                        className={`py-3.5 rounded-xl border px-4 flex items-center justify-center gap-2 font-bold transition ${
                                            pickupOption === "shop"
                                                ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 border-transparent shadow-lg"
                                                : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300"
                                        }`}
                                    >
                                        <Store className="h-4 w-4" />
                                        Store Pickup (0 TK)
                                    </button>
                                </div>

                                {pickupOption === "home" && (
                                    <div className="space-y-4 text-xs font-mono pt-2">
                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label className="block text-zinc-500 uppercase font-semibold">Shipping Region Zone</label>
                                                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase">
                                                    Auto-Selected for {selectedCity}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 relative p-1 bg-stone-200/80 dark:bg-zinc-950 rounded-2xl border border-stone-300 dark:border-zinc-800">
                                                <button
                                                    type="button"
                                                    onClick={() => setZone("dhaka")}
                                                    className={`py-3 rounded-xl border text-center transition-all duration-300 font-bold ${
                                                        zone === "dhaka"
                                                            ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 border-transparent shadow-md scale-102"
                                                            : "border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                                                    }`}
                                                >
                                                    Inside Dhaka (80 TK)
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setZone("outside")}
                                                    className={`py-3 rounded-xl border text-center transition-all duration-300 font-bold ${
                                                        zone === "outside"
                                                            ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 border-transparent shadow-md scale-102"
                                                            : "border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                                                    }`}
                                                >
                                                    Outside Dhaka (120 TK)
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-zinc-500 uppercase mb-1 font-semibold">Street Address</label>
                                            <textarea
                                                required
                                                rows={3}
                                                placeholder="House/Apartment #, Road #, Area details..."
                                                value={address}
                                                onChange={(e) => { setAddress(e.target.value); if (formErrors.address) setFormErrors((p) => ({ ...p, address: "" })); }}
                                                className={`w-full bg-stone-200 dark:bg-zinc-950 border rounded-xl p-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all resize-none ${
                                                    formErrors.address
                                                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                                                        : "border-stone-300 dark:border-zinc-800 focus:border-amber-500 focus:ring-amber-500/30"
                                                }`}
                                            />
                                            {formErrors.address && <p className="text-red-500 text-[10px] font-bold mt-1">{formErrors.address}</p>}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Payment Options Card */}
                            <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/60 p-6 backdrop-blur-xl space-y-6 shadow-xl">
                                <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">3. Select Payment Method</h2>

                                {/* Top-Level Payment Group Tabs: Online Payment vs Cash on Delivery */}
                                <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (paymentMethod === "cod") setPaymentMethod("bkash");
                                        }}
                                        className={`py-4 px-4 rounded-2xl border flex items-center justify-center gap-3 font-bold transition-all duration-300 ${
                                            paymentMethod !== "cod"
                                                ? "bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 shadow-xl ring-2 ring-amber-500/30 scale-102"
                                                : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 hover:border-amber-400"
                                        }`}
                                    >
                                        <Smartphone className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                                        <div className="text-left">
                                            <span className="block font-extrabold text-sm uppercase">Online Payment</span>
                                            <span className="text-[10px] opacity-75 font-normal">bKash, Nagad, Rocket</span>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("cod")}
                                        className={`py-4 px-4 rounded-2xl border flex items-center justify-center gap-3 font-bold transition-all duration-300 ${
                                            paymentMethod === "cod"
                                                ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 border-transparent shadow-xl ring-2 ring-zinc-500/30 scale-102"
                                                : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 hover:border-zinc-500"
                                        }`}
                                    >
                                        <Banknote className="w-5 h-5 text-emerald-500 shrink-0" />
                                        <div className="text-left">
                                            <span className="block font-extrabold text-sm uppercase">Cash on Delivery</span>
                                            <span className="text-[10px] opacity-75 font-normal">Pay upon package arrival</span>
                                        </div>
                                    </button>
                                </div>

                                {/* Sub-Option Selector for Online Mobile Payment Gateways */}
                                {paymentMethod !== "cod" && (
                                    <div className="space-y-3 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <label className="block text-zinc-500 uppercase text-[10px] font-mono tracking-widest font-bold">
                                            Select Mobile Banking Gateway:
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod("bkash")}
                                                className={`py-3.5 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition ${
                                                    paymentMethod === "bkash"
                                                        ? "bg-pink-600 text-white border-pink-500 shadow-lg scale-105"
                                                        : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-pink-500/50"
                                                }`}
                                            >
                                                <Smartphone className={`w-4 h-4 ${paymentMethod === "bkash" ? "text-white" : "text-pink-500"}`} />
                                                <span className="font-extrabold text-sm">bKash</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod("nagad")}
                                                className={`py-3.5 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition ${
                                                    paymentMethod === "nagad"
                                                        ? "bg-orange-600 text-white border-orange-500 shadow-lg scale-105"
                                                        : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-orange-500/50"
                                                }`}
                                            >
                                                <Flame className={`w-4 h-4 ${paymentMethod === "nagad" ? "text-white" : "text-orange-500"}`} />
                                                <span className="font-extrabold text-sm">Nagad</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod("rocket")}
                                                className={`py-3.5 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition ${
                                                    paymentMethod === "rocket"
                                                        ? "bg-purple-600 text-white border-purple-500 shadow-lg scale-105"
                                                        : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-purple-500/50"
                                                }`}
                                            >
                                                <Rocket className={`w-4 h-4 ${paymentMethod === "rocket" ? "text-white" : "text-purple-600 dark:text-purple-400"}`} />
                                                <span className="font-extrabold text-sm">Rocket</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Dynamic Payment Instructions Panel */}
                                {paymentMethod !== "cod" && activeAccountInfo && (
                                    <div className="bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800/80 rounded-none p-5 space-y-4 font-mono text-xs shadow-inner">
                                        <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold uppercase tracking-wider">
                                            <Wallet className="w-4 h-4" /> PAYMENT INSTRUCTIONS ({activeAccountInfo.name})
                                        </div>

                                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans text-xs">
                                            Please perform a <strong>{activeAccountInfo.action}</strong> of <strong>৳{grandTotal.toFixed(0)} BDT</strong> to our official merchant account below, then input your sender account & Trx ID.
                                        </p>

                                        <div className="flex items-center justify-between bg-stone-100 dark:bg-zinc-900 p-3 rounded-xl border border-stone-300 dark:border-zinc-800">
                                            <div>
                                                <span className="text-[10px] text-zinc-500 uppercase block">{activeAccountInfo.name} Merchant Number</span>
                                                <span className="text-base font-bold font-mono text-zinc-900 dark:text-zinc-100">{activeAccountInfo.account}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleCopyAccount(activeAccountInfo.account)}
                                                className="px-3 py-1.5 bg-stone-300 dark:bg-zinc-800 hover:bg-stone-400 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5"
                                            >
                                                {copiedAccount ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                {copiedAccount ? "Copied!" : "Copy"}
                                            </button>
                                        </div>

                                        {/* Mobile Banking Input Fields */}
                                        <div className="grid sm:grid-cols-2 gap-4 pt-2">
                                            <div>
                                                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Your {activeAccountInfo.name} Sender Number</label>
                                                <input
                                                    type="text"
                                                    required={paymentMethod !== "cod"}
                                                    placeholder="017XXXXXXXX"
                                                    value={senderAccount}
                                                    onChange={(e) => { setSenderAccount(e.target.value); if (formErrors.sender) setFormErrors((p) => ({ ...p, sender: "" })); }}
                                                    className={`w-full bg-stone-100 dark:bg-zinc-900 border rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 transition-all ${
                                                        formErrors.sender
                                                            ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                                                            : "border-stone-300 dark:border-zinc-800 focus:border-amber-500 focus:ring-amber-500/30"
                                                    }`}
                                                />
                                                {formErrors.sender && <p className="text-red-500 text-[10px] font-bold mt-1">{formErrors.sender}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Transaction ID (Trx ID)</label>
                                                <input
                                                    type="text"
                                                    required={paymentMethod !== "cod"}
                                                    placeholder="e.g. 9J2K8L1P"
                                                    value={transactionId}
                                                    onChange={(e) => { setTransactionId(e.target.value); if (formErrors.transaction) setFormErrors((p) => ({ ...p, transaction: "" })); }}
                                                    className={`w-full bg-stone-100 dark:bg-zinc-900 border rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100 font-bold uppercase focus:outline-none focus:ring-2 transition-all ${
                                                        formErrors.transaction
                                                            ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                                                            : "border-stone-300 dark:border-zinc-800 focus:border-amber-500 focus:ring-amber-500/30"
                                                    }`}
                                                />
                                                {formErrors.transaction && <p className="text-red-500 text-[10px] font-bold mt-1">{formErrors.transaction}</p>}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Right Order Summary & Promo Card */}
                        <aside className="space-y-6 lg:sticky lg:top-28">
                            <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/70 p-6 backdrop-blur-xl space-y-6 shadow-xl">
                                <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100 border-b border-stone-200 dark:border-zinc-800/80 pb-4">
                                    Order Summary ({items.length} Items)
                                </h2>

                                {/* Items List */}
                                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                                    {items.map((it) => (
                                        <div key={it.id} className="flex items-center justify-between text-xs font-mono border-b border-stone-200 dark:border-zinc-800/60 pb-2">
                                            <div className="min-w-0 pr-2">
                                                <p className="font-bold text-zinc-800 dark:text-zinc-200 truncate">{it.name}</p>
                                                <p className="text-[10px] text-zinc-500">Qty: {it.qty}</p>
                                            </div>
                                            <span className="font-bold text-zinc-900 dark:text-zinc-100">৳{(it.price * it.qty).toFixed(0)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Promo Code Box */}
                                <div className="pt-2 border-t border-stone-200 dark:border-zinc-800/80 space-y-2 font-mono text-xs">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase flex items-center gap-1">
                                        <Tag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Apply Coupon Code
                                    </label>

                                    {appliedCoupon ? (
                                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-between">
                                            <div>
                                                <span className="font-bold uppercase block">{appliedCoupon.code}</span>
                                                <span className="text-[10px]">Saved ৳{appliedCoupon.discount_amount.toFixed(0)} BDT</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setAppliedCoupon(null)}
                                                className="text-xs text-red-500 font-bold hover:underline"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="e.g. AURA10"
                                                value={couponInput}
                                                onChange={(e) => setCouponInput(e.target.value)}
                                                className="flex-1 bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100 font-bold uppercase focus:outline-none focus:border-amber-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleApplyCoupon}
                                                disabled={applyingCoupon}
                                                className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl transition shadow"
                                            >
                                                {applyingCoupon ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
                                            </button>
                                        </div>
                                    )}

                                    {couponError && <p className="text-red-500 text-[10px] font-bold">{couponError}</p>}
                                </div>

                                {/* Calculation Breakdown */}
                                <div className="space-y-2 pt-4 border-t border-stone-200 dark:border-zinc-800/80 text-xs font-mono">
                                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                        <span>Subtotal</span>
                                        <span>৳{subtotal.toFixed(0)} BDT</span>
                                    </div>
                                    
                                    {discountAmount > 0 && (
                                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                                            <span>Coupon Discount</span>
                                            <span>- ৳{discountAmount.toFixed(0)} BDT</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                        <span>Shipping ({selectedCity})</span>
                                        <span>{deliveryCharge === 0 ? "FREE" : `৳${deliveryCharge} BDT`}</span>
                                    </div>

                                    <div className="flex justify-between text-base font-bold text-zinc-900 dark:text-zinc-100 pt-3 border-t border-stone-200 dark:border-zinc-800/80">
                                        <span>Grand Total</span>
                                        <span className="text-amber-700 dark:text-amber-300">৳{grandTotal.toFixed(0)} BDT</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-2xl transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" /> Processing Order...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Confirm Order (৳{grandTotal.toFixed(0)} BDT)
                                        </>
                                    )}
                                </button>

                                <div className="text-[10px] font-mono text-zinc-500 text-center flex items-center justify-center gap-1.5 pt-2">
                                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                    SSL Encrypted 256-Bit Secure Checkout
                                </div>
                            </div>
                        </aside>

                    </div>
                </form>
            </main>

            <Footer />
        </div>
    );
}
