import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreditCard, Truck } from "lucide-react";

import { loadStripe } from "@stripe/stripe-js/pure";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useCartStore } from "../store/useCartStore";
import { useAuthStore } from "../store/useAuthStore";
import { checkoutOrder } from "../services/api";

const stripePromise = loadStripe("pk_test_TYooMQauvdEDq54NiTphI7jx");

function CheckoutForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const cart = useCartStore((state: any) => state.cart || state.items || []);
  const clearCart = useCartStore((state: any) => state.clearCart);
  const token = useAuthStore((state: any) => state.token);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<"STRIPE" | "COD">("STRIPE");

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const totalAmount = (Array.isArray(cart) ? cart : []).reduce(
    (total: number, item: any) => total + (item?.price || 0) * (item?.quantity || 1), 
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("You must be logged in to checkout.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderPayload = {
        userId: "user-123", 
        userEmail: "customer@dropforge.com",
        shippingAddress: address,
        city: city,
        postalCode: postalCode,
        paymentMethod: method,
        totalAmount: totalAmount,
      };

      const response = await checkoutOrder(orderPayload, token);

      if (method === "STRIPE" && response.clientSecret) {
        if (!stripe || !elements) throw new Error("Stripe is not loaded");
        
        const cardElement = elements.getElement(CardElement);
        if (!cardElement) throw new Error("Card element not found");

        const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
          response.clientSecret,
          { payment_method: { card: cardElement } }
        );

        if (stripeError) {
          throw new Error(stripeError.message);
        } else if (paymentIntent && paymentIntent.status === "succeeded") {
          console.log("Payment Succeeded!");
        }
      }

      clearCart();
      onSuccess();
      alert(`Order placed successfully using ${method}!`);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 mt-2">
      {error && (
        <div className="p-4 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100">
          {error}
        </div>
      )}

      <div className="space-y-5">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Shipping Details</h3>
        
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="address" className="text-zinc-700 ml-1">Street Address</Label>
            <Input 
              id="address" 
              required 
              value={address} 
              onChange={(e) => setAddress(e.target.value)} 
              className="h-12 bg-zinc-50/50 border-zinc-200 rounded-xl px-4 focus:bg-white transition-colors"
              placeholder="123 Main St"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="city" className="text-zinc-700 ml-1">City</Label>
              <Input 
                id="city" 
                required 
                value={city} 
                onChange={(e) => setCity(e.target.value)} 
                className="h-12 bg-zinc-50/50 border-zinc-200 rounded-xl px-4 focus:bg-white transition-colors"
                placeholder="City"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zip" className="text-zinc-700 ml-1">Postal Code</Label>
              <Input 
                id="zip" 
                required 
                value={postalCode} 
                onChange={(e) => setPostalCode(e.target.value)} 
                className="h-12 bg-zinc-50/50 border-zinc-200 rounded-xl px-4 focus:bg-white transition-colors"
                placeholder="Zip Code"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Payment Method</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setMethod("STRIPE")}
            className={`p-4 border-2 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${
              method === "STRIPE" 
                ? "border-zinc-900 bg-zinc-50/80 text-zinc-900 shadow-sm" 
                : "border-zinc-100 bg-white text-zinc-500 hover:border-zinc-200 hover:bg-zinc-50/50"
            }`}
          >
            <CreditCard className="h-6 w-6 mb-1" />
            <span className="text-sm font-semibold">Credit Card</span>
          </button>
          
          <button
            type="button"
            onClick={() => setMethod("COD")}
            className={`p-4 border-2 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${
              method === "COD" 
                ? "border-zinc-900 bg-zinc-50/80 text-zinc-900 shadow-sm" 
                : "border-zinc-100 bg-white text-zinc-500 hover:border-zinc-200 hover:bg-zinc-50/50"
            }`}
          >
            <Truck className="h-6 w-6 mb-1" />
            <span className="text-sm font-semibold">Cash on Delivery</span>
          </button>
        </div>

        {method === "STRIPE" && (
          <div className="p-4 border border-zinc-200 rounded-xl bg-white shadow-sm mt-4">
            <CardElement 
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#18181b',
                    '::placeholder': { color: '#a1a1aa' },
                  },
                },
              }} 
            />
          </div>
        )}
      </div>

      <div className="pt-4">
        <Button 
          type="submit" 
          className="w-full text-lg h-14 rounded-xl shadow-md transition-all hover:scale-[1.01]" 
          disabled={loading || cart.length === 0}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Processing...
            </span>
          ) : method === "COD" ? (
            "Confirm Order"
          ) : (
            `Pay $${totalAmount.toFixed(2)}`
          )}
        </Button>
      </div>
    </form>
  );
}

export function CheckoutModal() {
  const [isOpen, setIsOpen] = useState(false);
  const isAuthenticated = useAuthStore((state: any) => state.isAuthenticated);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full mt-6 rounded-xl shadow-sm h-12 text-md" size="lg" disabled={!isAuthenticated}>
          {isAuthenticated ? "Secure Checkout" : "Login to Checkout"}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] bg-white p-6 sm:p-8 rounded-2xl max-h-[90vh] overflow-y-auto border-0 shadow-2xl">
        <DialogHeader className="border-b border-zinc-100 pb-5">
          <DialogTitle className="text-2xl font-bold text-zinc-900 tracking-tight">Complete your order</DialogTitle>
        </DialogHeader>
        
        <Elements stripe={stripePromise}>
          <CheckoutForm onSuccess={() => setIsOpen(false)} />
        </Elements>
      </DialogContent>
    </Dialog>
  );
}