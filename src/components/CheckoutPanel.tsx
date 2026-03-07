"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuthUser } from "@/store/slices/auth-slice";
import {
  selectCartItems,
  selectCartTotalPrice,
} from "@/store/slices/cart-slice";
import {
  checkoutReset,
  checkoutStepChanged,
  orderPlaced,
  selectLastOrder,
} from "@/store/slices/checkout-slice";
import { ShippingInfo } from "@/types";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Loader2,
  Package,
  Truck,
} from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

interface CheckoutPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const emptyShipping: ShippingInfo = {
  fullName: "",
  address: "123 Main Street",
  city: "New York",
  zipCode: "10001",
  country: "United States",
};

export function CheckoutPanel({ open, onOpenChange }: CheckoutPanelProps) {
  const dispatch = useAppDispatch();
  const { step, status } = useAppSelector((state) => state.checkout);
  const lastOrder = useAppSelector(selectLastOrder);
  const cartItems = useAppSelector(selectCartItems);
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const user = useAppSelector(selectAuthUser);

  const [shippingInfo, setShippingInfo] = useState(emptyShipping);

  const handleClose = () => {
    if (step === "confirmation") {
      setShippingInfo(emptyShipping);
      dispatch(checkoutReset());
    }
    onOpenChange(false);
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(checkoutStepChanged("review"));
  };

  const handlePlaceOrder = async () => {
    dispatch(orderPlaced(shippingInfo));
  };

  const stepLabels: Record<string, string> = {
    shipping: "Shipping Information",
    review: "Review Order",
    confirmation: "Order Confirmed",
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Checkout
          </SheetTitle>
          <SheetDescription>
            {stepLabels[step] || "Complete your purchase"}
          </SheetDescription>
        </SheetHeader>

        {/* Step indicator */}
        <div className="flex items-center gap-2 py-4">
          {(["shipping", "review", "confirmation"] as const).map((s, i) => (
            <React.Fragment key={s}>
              <div
                className={`flex items-center justify-center h-8 w-8 rounded-full text-xs font-bold ${
                  step === s
                    ? "bg-accent text-accent-foreground"
                    : step === "confirmation" || (step === "review" && i === 0)
                      ? "bg-success text-success-foreground"
                      : "bg-secondary text-muted-foreground"
                }`}
              >
                {step === "confirmation" || (step === "review" && i === 0) ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  i + 1
                )}
              </div>
              {i < 2 && <div className="flex-1 h-0.5 bg-border rounded" />}
            </React.Fragment>
          ))}
        </div>

        {step === "shipping" && (
          <form
            onSubmit={handleShippingSubmit}
            className="flex-1 flex flex-col gap-4"
          >
            <div className="space-y-4 flex-1">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={shippingInfo.fullName}
                  onChange={(e) =>
                    setShippingInfo({
                      ...shippingInfo,
                      fullName: e.target.value,
                    })
                  }
                  ref={() => {
                    if (!shippingInfo.fullName && user) {
                      setShippingInfo({
                        ...emptyShipping,
                        fullName: `${user.name.firstname} ${user.name.lastname}`,
                      });
                    }
                  }}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={shippingInfo.address}
                  onChange={(e) =>
                    setShippingInfo({
                      ...shippingInfo,
                      address: e.target.value,
                    })
                  }
                  placeholder="123 Main Street"
                  required={true}
                  autoFocus={true}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={shippingInfo.city}
                    onChange={(e) =>
                      setShippingInfo({ ...shippingInfo, city: e.target.value })
                    }
                    placeholder="New York"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipCode">Zip Code</Label>
                  <Input
                    id="zipCode"
                    value={shippingInfo.zipCode}
                    onChange={(e) =>
                      setShippingInfo({
                        ...shippingInfo,
                        zipCode: e.target.value,
                      })
                    }
                    placeholder="10001"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={shippingInfo.country}
                  onChange={(e) =>
                    setShippingInfo({
                      ...shippingInfo,
                      country: e.target.value,
                    })
                  }
                  placeholder="United States"
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full gap-2">
              Continue to Review
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}

        {step === "review" && (
          <div className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 pb-4">
              <div className="bg-secondary rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    Ships to
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {shippingInfo.fullName ||
                    `${user?.name.firstname} ${user?.name.lastname}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {shippingInfo.address}, {shippingInfo.city}{" "}
                  {shippingInfo.zipCode}
                </p>
                <p className="text-sm text-muted-foreground">
                  {shippingInfo.country}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">
                  Items ({cartItems.length})
                </h4>
                {cartItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3"
                  >
                    <div className="relative h-12 w-12 bg-secondary rounded overflow-hidden shrink-0">
                      <Image
                        src={item.product.image || "/placeholder.svg"}
                        alt={item.product.title}
                        fill
                        className="object-cover p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm line-clamp-1 text-foreground">
                        {item.product.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex justify-between text-lg font-semibold">
                <span className="text-foreground">Total</span>
                <span className="text-accent">${totalPrice.toFixed(2)}</span>
              </div>
              <Button
                className="w-full"
                size="lg"
                disabled={status === "pending"}
                onClick={handlePlaceOrder}
              >
                {status === "pending" ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Place Order"
                )}
              </Button>
              <Button
                variant="outline"
                className="w-full bg-transparent gap-2"
                onClick={() => dispatch(checkoutStepChanged("shipping"))}
                disabled={status === "pending"}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Shipping
              </Button>
            </div>
          </div>
        )}

        {step === "confirmation" && lastOrder && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
            <div className="rounded-full bg-success/10 p-6 mb-4">
              <CheckCircle className="h-12 w-12 text-success" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              Order Placed!
            </h3>
            <p className="text-muted-foreground mb-1">
              Order ID: {lastOrder.id}
            </p>
            <p className="text-lg font-semibold text-accent mb-6">
              ${lastOrder.total.toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground max-w-xs">
              {lastOrder.items.length} item
              {lastOrder.items.length > 1 ? "s" : ""} will be shipped to{" "}
              {lastOrder.shipping.city}, {lastOrder.shipping.country}
            </p>
            <Button className="mt-6" onClick={handleClose}>
              Continue Shopping
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
