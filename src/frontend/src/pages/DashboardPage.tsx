import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@tanstack/react-router";
import {
  ArrowRightLeft,
  Check,
  ClockArrowUp,
  Copy,
  CreditCard,
  Mail,
  Phone,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Transaction } from "../backend.d";
import Layout from "../components/Layout";
import { useDashboard } from "../hooks/useQueries";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(createdAt: bigint) {
  const ms = Number(createdAt) / 1_000_000;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

function TransactionRow({
  tx,
  myAccount,
  index,
}: {
  tx: Transaction;
  myAccount: string;
  index: number;
}) {
  const isSender = tx.senderAccount === myAccount;
  const isReceived = !isSender;

  return (
    <TableRow
      className="border-border/40 hover:bg-muted/30 transition-colors"
      data-ocid={`transactions.row.${index + 1}`}
    >
      <TableCell className="py-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
              isReceived
                ? "bg-success/15 text-success"
                : "bg-destructive/15 text-destructive"
            }`}
          >
            {isReceived ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
          </div>
          <div>
            <div className="text-xs font-medium">
              {isReceived
                ? `From ${tx.senderAccount}`
                : `To ${tx.receiverAccount}`}
            </div>
            <div className="text-xs text-muted-foreground">
              {formatDate(tx.createdAt)}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="py-3">
        <Badge
          variant="outline"
          className={`text-xs ${
            isReceived
              ? "border-success/40 text-success bg-success/10"
              : "border-destructive/40 text-destructive bg-destructive/10"
          }`}
        >
          {isReceived ? "Received" : "Sent"}
        </Badge>
      </TableCell>
      <TableCell
        className={`py-3 font-semibold text-right ${isReceived ? "text-success" : "text-destructive"}`}
      >
        {isReceived ? "+" : "-"}
        {formatCurrency(tx.amount)}
      </TableCell>
    </TableRow>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-border/40">
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-border/40">
            <CardContent className="p-6">
              <Skeleton className="h-5 w-36 mb-4" />
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 border-b border-border/30"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-7 h-7 rounded-full" />
                    <div>
                      <Skeleton className="h-3 w-32 mb-1.5" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <Card className="border-border/40">
          <CardContent className="p-6">
            <Skeleton className="h-5 w-28 mb-4" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: dashboard, isLoading } = useDashboard();
  const [copied, setCopied] = useState(false);

  const copyAccountNumber = () => {
    if (dashboard?.profile.accountNumber) {
      navigator.clipboard.writeText(dashboard.profile.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const profile = dashboard?.profile;
  const transactions = dashboard?.last5Transactions ?? [];

  return (
    <Layout>
      <div className="p-6 lg:p-8 max-w-6xl" data-ocid="dashboard.section">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-foreground">
              {profile
                ? `Welcome back, ${profile.name.split(" ")[0]}`
                : "Dashboard"}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Here's an overview of your account
            </p>
          </motion.div>
        </div>

        {isLoading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-6 animate-fade-in">
            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Balance card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card
                  className="border-gold/20 bg-card card-gold-accent overflow-hidden relative"
                  data-ocid="dashboard.balance_card"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full -translate-x-4 -translate-y-4 blur-xl" />
                  <CardContent className="p-6 relative">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Available Balance
                      </span>
                      <TrendingUp className="w-4 h-4 text-gold" />
                    </div>
                    <div className="font-display font-bold text-3xl text-foreground mt-2">
                      {profile ? formatCurrency(profile.balance) : "—"}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      <span className="text-xs text-muted-foreground">
                        Live balance
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Account Number */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <Card className="border-border/40 bg-card card-glow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Account Number
                      </span>
                      <CreditCard className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="font-display font-bold text-xl text-foreground mt-2 tracking-wider">
                      {profile?.accountNumber ?? "—"}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-3 h-7 px-2 text-xs text-muted-foreground hover:text-foreground -mx-1"
                      onClick={copyAccountNumber}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 mr-1 text-success" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy number
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Status */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-border/40 bg-card card-glow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Account Status
                      </span>
                      <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="mt-2">
                      <Badge
                        className={`text-sm font-semibold px-3 py-1 ${
                          profile?.status === "active"
                            ? "bg-success/15 text-success border-success/30"
                            : "bg-destructive/15 text-destructive border-destructive/30"
                        }`}
                        variant="outline"
                      >
                        {profile?.status === "active"
                          ? "● Active"
                          : "● Blocked"}
                      </Badge>
                    </div>
                    <div className="mt-3 text-xs text-muted-foreground">
                      Role:{" "}
                      <span className="text-foreground capitalize">
                        {profile?.role ?? "—"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Main content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Transactions */}
              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Card className="border-border/40 bg-card card-glow">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <CardTitle className="font-display text-base font-semibold">
                      Recent Transactions
                    </CardTitle>
                    <Link to="/transactions">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground hover:text-primary h-7"
                      >
                        View all →
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="p-0">
                    {transactions.length === 0 ? (
                      <div className="py-12 flex flex-col items-center gap-3 text-center px-6">
                        <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center">
                          <ClockArrowUp className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            No transactions yet
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Your recent activity will appear here
                          </p>
                        </div>
                      </div>
                    ) : (
                      <Table data-ocid="transactions.table">
                        <TableHeader>
                          <TableRow className="border-border/40 hover:bg-transparent">
                            <TableHead className="text-xs text-muted-foreground font-medium">
                              Transaction
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground font-medium">
                              Type
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground font-medium text-right">
                              Amount
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactions.map((tx, i) => (
                            <TransactionRow
                              key={tx.id}
                              tx={tx}
                              myAccount={profile?.accountNumber ?? ""}
                              index={i}
                            />
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Profile Details */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-border/40 bg-card card-glow">
                  <CardHeader className="pb-3">
                    <CardTitle className="font-display text-base font-semibold">
                      Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      {
                        icon: <User className="w-3.5 h-3.5" />,
                        label: "Name",
                        value: profile?.name,
                      },
                      {
                        icon: <Mail className="w-3.5 h-3.5" />,
                        label: "Email",
                        value: profile?.email,
                      },
                      {
                        icon: <Phone className="w-3.5 h-3.5" />,
                        label: "Phone",
                        value: profile?.phone,
                      },
                    ].map(({ icon, label, value }) => (
                      <div key={label} className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          {icon}
                          {label}
                        </div>
                        <div className="text-sm font-medium text-foreground truncate">
                          {value ?? "—"}
                        </div>
                      </div>
                    ))}

                    <div className="pt-2 border-t border-border/40 space-y-3">
                      <Link to="/transfer">
                        <Button className="w-full h-9 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90">
                          <ArrowRightLeft className="w-3.5 h-3.5 mr-2" />
                          Transfer Money
                        </Button>
                      </Link>
                      <Link to="/transactions">
                        <Button
                          variant="outline"
                          className="w-full h-9 text-sm border-border/60 hover:bg-secondary"
                        >
                          <ClockArrowUp className="w-3.5 h-3.5 mr-2" />
                          All Transactions
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
