"use client";

import { ArrowLeft, CreditCard, Gift, Pencil, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { EditCustomerDialog } from "@/components/customers/edit-customer-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBranch } from "@/hooks/use-branch";
import { useCustomer, useDeleteCustomer } from "@/hooks/use-customers";
import { ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/format";

// /customers/view?id=<customerId>. A query parameter rather than a
// /customers/[id] segment so the page can be pre-built as a static file (the
// Android app bundles the UI as a static export, which can't render unknown ids).
export default function CustomerDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <CustomerDetailFromQuery />
    </Suspense>
  );
}

function CustomerDetailFromQuery() {
  const id = useSearchParams().get("id");
  if (!id) return <p className="text-sm text-muted-foreground">No customer selected.</p>;
  return <CustomerDetail id={id} />;
}

function CustomerDetail({ id }: { id: string }) {
  const { branchId } = useBranch();
  const { data: customer, isLoading } = useCustomer(branchId, id);
  const router = useRouter();
  const deleteCustomer = useDeleteCustomer(branchId);
  const [isEditing, setIsEditing] = useState(false);

  if (isLoading || !customer) {
    return <Skeleton className="h-96 rounded-2xl" />;
  }

  const onDelete = () => {
    if (!confirm(`Delete ${customer.name ?? "this customer"}? This cannot be undone.`)) return;
    deleteCustomer.mutate(customer.id, {
      onSuccess: () => {
        toast.success(`${customer.name ?? "Customer"} deleted`);
        router.replace("/customers");
      },
      onError: (err) =>
        toast.error(err instanceof ApiError ? err.message : "Could not delete customer"),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/customers"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Customers
          </Link>
          <h1 className="mt-2 break-words text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-[32px]">
            {customer.name ?? "Unnamed customer"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {[customer.phone, customer.email, customer.address].filter(Boolean).join(" · ") ||
              "No contact info on file"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatTile
          icon={<Star className="h-5 w-5" />}
          tone="bg-warning/10 text-warning"
          label="Loyalty points"
          value={customer.loyaltyPoints}
        />
        <StatTile
          icon={<Gift className="h-5 w-5" />}
          tone="bg-success/10 text-success"
          label="Store credit"
          value={formatCurrency(customer.walletBalance)}
        />
        <StatTile
          icon={<CreditCard className="h-5 w-5" />}
          tone="bg-primary/10 text-primary"
          label="Gift cards"
          value={customer.giftCards.length}
        />
      </div>

      {customer.allergies && (
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Allergies
          </p>
          <p className="mt-1 text-sm text-destructive">{customer.allergies}</p>
        </Card>
      )}

      {customer.giftCards.length > 0 && (
        <Card className="flex flex-col gap-3 p-5">
          <h2 className="text-[18px] font-medium text-foreground">Gift cards</h2>
          <div className="flex flex-col divide-y divide-border">
            {customer.giftCards.map((gc) => (
              <div key={gc.id} className="flex items-center justify-between py-2 text-sm">
                <span className="font-mono text-muted-foreground">{gc.code}</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatCurrency(gc.balance)} / {formatCurrency(gc.initialValue)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="text-[18px] font-medium text-foreground">Order history</h2>
        {customer.orders.length > 0 ? (
          <div className="flex flex-col divide-y divide-border">
            {customer.orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-2.5 text-sm">
                <div className="flex flex-col">
                  <span className="font-medium text-foreground">#{o.orderNumber}</span>
                  <Badge variant="secondary" className="mt-0.5 w-fit text-[11px] font-normal">
                    {new Date(o.billedAt).toLocaleDateString()}
                  </Badge>
                </div>
                <span className="font-medium tabular-nums text-foreground">
                  {formatCurrency(o.totalAmount)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-sm text-muted-foreground">No paid orders yet.</p>
        )}
      </Card>

      {isEditing && (
        <EditCustomerDialog
          branchId={branchId}
          customer={customer}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}

// One number about the customer. Phones: three small tiles in a row, icon,
// label and number centred. Wider screens: icon beside the text.
function StatTile({
  icon,
  tone,
  label,
  value,
}: {
  icon: React.ReactNode;
  tone: string;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center gap-2 px-2 py-4 text-center sm:flex-row sm:gap-3 sm:p-5 sm:text-left">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</div>
      <div className="flex min-w-0 flex-col items-center sm:items-start">
        <p className="text-xs leading-tight text-muted-foreground">{label}</p>
        <p className="mt-0.5 max-w-full truncate text-lg font-semibold tabular-nums text-foreground sm:text-xl">{value}</p>
      </div>
    </Card>
  );
}
