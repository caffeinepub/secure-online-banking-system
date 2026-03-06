import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { useMyProfile } from "../hooks/useQueries";
import { useTransfer } from "../hooks/useQueries";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export default function TransferPage() {
  const { data: profile } = useMyProfile();
  const transfer = useTransfer();

  const [form, setForm] = useState({ receiverAccount: "", amount: "" });
  const [errors, setErrors] = useState({ receiverAccount: "", amount: "" });
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const newErrors = { receiverAccount: "", amount: "" };
    let valid = true;

    const acct = form.receiverAccount.trim();
    if (!acct) {
      newErrors.receiverAccount = "Account number is required";
      valid = false;
    } else if (!/^\d{10}$/.test(acct)) {
      newErrors.receiverAccount = "Account number must be exactly 10 digits";
      valid = false;
    } else if (profile && acct === profile.accountNumber) {
      newErrors.receiverAccount = "You cannot transfer to your own account";
      valid = false;
    }

    const amt = Number.parseFloat(form.amount);
    if (!form.amount || Number.isNaN(amt) || amt <= 0) {
      newErrors.amount = "Amount must be greater than 0";
      valid = false;
    } else if (profile && amt > profile.balance) {
      newErrors.amount = `Insufficient balance. Available: ${formatCurrency(profile.balance)}`;
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await transfer.mutateAsync({
        receiverAccountNumber: form.receiverAccount.trim(),
        amount: Number.parseFloat(form.amount),
      });
      setSuccess(true);
      setForm({ receiverAccount: "", amount: "" });
      toast.success("Transfer completed successfully!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Transfer failed";
      toast.error(msg);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setErrors({ receiverAccount: "", amount: "" });
  };

  return (
    <Layout>
      <div className="p-6 lg:p-8 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <Link to="/dashboard">
            <Button
              variant="ghost"
              size="sm"
              className="mb-4 text-muted-foreground hover:text-foreground -ml-2 gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-foreground">
              Transfer Money
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Send funds instantly to any account
            </p>
          </motion.div>
        </div>

        <div className="space-y-4">
          {/* Balance display */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-gold/20 card-gold-accent">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    Available Balance
                  </div>
                  <div className="font-display font-bold text-2xl text-foreground">
                    {profile ? formatCurrency(profile.balance) : "—"}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-gold" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Transfer form / Success state */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            {success ? (
              <Card className="border-success/20 bg-card card-glow">
                <CardContent className="py-10 flex flex-col items-center gap-4 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-16 h-16 rounded-full bg-success/15 border border-success/30 flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </motion.div>
                  <div>
                    <h2 className="font-display font-bold text-xl text-foreground mb-1">
                      Transfer Successful
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Funds have been sent to the recipient's account.
                    </p>
                  </div>
                  <div className="flex gap-3 mt-2">
                    <Button
                      onClick={handleReset}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Make Another Transfer
                    </Button>
                    <Link to="/dashboard">
                      <Button variant="outline" className="border-border/60">
                        Back to Dashboard
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border/40 bg-card card-glow">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
                      <ArrowRightLeft className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="font-display text-lg">
                        Send Funds
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Enter recipient account number and amount
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Receiver account */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="receiverAccount"
                        className="text-sm font-medium"
                      >
                        Recipient Account Number
                      </Label>
                      <Input
                        id="receiverAccount"
                        placeholder="Enter 10-digit account number"
                        value={form.receiverAccount}
                        onChange={(e) => {
                          const val = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10);
                          setForm({ ...form, receiverAccount: val });
                        }}
                        className={`bg-input/50 border-border/60 font-mono tracking-wider text-base h-11 ${
                          errors.receiverAccount
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                        }`}
                        maxLength={10}
                        data-ocid="transfer.receiver_input"
                      />
                      {errors.receiverAccount ? (
                        <div className="flex items-center gap-1.5 text-xs text-destructive">
                          <AlertCircle className="w-3 h-3 flex-shrink-0" />
                          {errors.receiverAccount}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          10-digit account number (digits only)
                        </p>
                      )}
                    </div>

                    {/* Amount */}
                    <div className="space-y-1.5">
                      <Label htmlFor="amount" className="text-sm font-medium">
                        Amount (USD)
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                          $
                        </span>
                        <Input
                          id="amount"
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="0.00"
                          value={form.amount}
                          onChange={(e) =>
                            setForm({ ...form, amount: e.target.value })
                          }
                          className={`bg-input/50 border-border/60 pl-7 h-11 text-base ${
                            errors.amount
                              ? "border-destructive focus-visible:ring-destructive"
                              : ""
                          }`}
                          data-ocid="transfer.amount_input"
                        />
                      </div>
                      {errors.amount ? (
                        <div className="flex items-center gap-1.5 text-xs text-destructive">
                          <AlertCircle className="w-3 h-3 flex-shrink-0" />
                          {errors.amount}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Minimum transfer: $0.01
                        </p>
                      )}
                    </div>

                    {/* Preview */}
                    {form.receiverAccount &&
                      form.amount &&
                      !errors.receiverAccount &&
                      !errors.amount && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="bg-muted/40 rounded-lg p-4 border border-border/40 text-sm space-y-2"
                        >
                          <div className="font-medium text-foreground text-xs uppercase tracking-wider mb-2">
                            Transfer Summary
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              To Account
                            </span>
                            <span className="font-mono font-medium">
                              {form.receiverAccount}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              Amount
                            </span>
                            <span className="font-semibold text-foreground">
                              {formatCurrency(
                                Number.parseFloat(form.amount) || 0,
                              )}
                            </span>
                          </div>
                          {profile && (
                            <div className="flex justify-between pt-1 border-t border-border/30">
                              <span className="text-muted-foreground">
                                Balance after
                              </span>
                              <span className="font-medium">
                                {formatCurrency(
                                  profile.balance -
                                    (Number.parseFloat(form.amount) || 0),
                                )}
                              </span>
                            </div>
                          )}
                        </motion.div>
                      )}

                    <Button
                      type="submit"
                      className="w-full h-11 font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
                      disabled={transfer.isPending}
                      data-ocid="transfer.submit_button"
                    >
                      {transfer.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <ArrowRightLeft className="w-4 h-4 mr-2" />
                          Send{" "}
                          {form.amount
                            ? formatCurrency(Number.parseFloat(form.amount))
                            : "Money"}
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
