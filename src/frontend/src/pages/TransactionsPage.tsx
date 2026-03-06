import { Badge } from "@/components/ui/badge";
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
import { ClockArrowUp, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import type { Transaction } from "../backend.d";
import Layout from "../components/Layout";
import { useMyProfile, useMyTransactions } from "../hooks/useQueries";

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
    year: "numeric",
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
      className="border-border/30 hover:bg-muted/20 transition-colors"
      data-ocid={`transactions.row.${index + 1}`}
    >
      <TableCell className="py-3.5 text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(tx.createdAt)}
      </TableCell>
      <TableCell className="py-3.5">
        <Badge
          variant="outline"
          className={`text-xs font-medium flex items-center gap-1 w-fit ${
            isReceived
              ? "border-success/40 text-success bg-success/10"
              : "border-destructive/40 text-destructive bg-destructive/10"
          }`}
        >
          {isReceived ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {isReceived ? "Received" : "Sent"}
        </Badge>
      </TableCell>
      <TableCell className="py-3.5 font-mono text-xs text-muted-foreground">
        {tx.senderAccount}
      </TableCell>
      <TableCell className="py-3.5 font-mono text-xs text-muted-foreground">
        {tx.receiverAccount}
      </TableCell>
      <TableCell
        className={`py-3.5 font-bold text-right whitespace-nowrap ${isReceived ? "text-success" : "text-destructive"}`}
      >
        {isReceived ? "+" : "-"}
        {formatCurrency(tx.amount)}
      </TableCell>
      <TableCell className="py-3.5">
        <Badge
          variant="outline"
          className={`text-xs capitalize ${
            tx.status === "completed"
              ? "border-success/40 text-success bg-success/10"
              : tx.status === "failed"
                ? "border-destructive/40 text-destructive bg-destructive/10"
                : "border-muted-foreground/30 text-muted-foreground"
          }`}
        >
          {tx.status}
        </Badge>
      </TableCell>
    </TableRow>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="flex items-center gap-4 py-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20 ml-auto" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default function TransactionsPage() {
  const { data: transactions = [], isLoading } = useMyTransactions();
  const { data: profile } = useMyProfile();

  const sorted = [...transactions].sort(
    (a, b) => Number(b.createdAt) - Number(a.createdAt),
  );

  const totalReceived = sorted
    .filter((t) => t.receiverAccount === profile?.accountNumber)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSent = sorted
    .filter((t) => t.senderAccount === profile?.accountNumber)
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <Layout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-foreground">
            Transaction History
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Complete record of all your account activity
          </p>
        </motion.div>

        {/* Summary stats */}
        {!isLoading && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-border/40 bg-card card-glow">
              <CardContent className="p-5">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  Total Transactions
                </div>
                <div className="font-display font-bold text-2xl text-foreground">
                  {sorted.length}
                </div>
              </CardContent>
            </Card>
            <Card className="border-success/20 bg-card">
              <CardContent className="p-5">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-success" />
                  Total Received
                </div>
                <div className="font-display font-bold text-2xl text-success">
                  {formatCurrency(totalReceived)}
                </div>
              </CardContent>
            </Card>
            <Card className="border-destructive/20 bg-card">
              <CardContent className="p-5">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-destructive" />
                  Total Sent
                </div>
                <div className="font-display font-bold text-2xl text-destructive">
                  {formatCurrency(totalSent)}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="border-border/40 bg-card card-glow">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base font-semibold">
                All Transactions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <TableSkeleton />
              ) : sorted.length === 0 ? (
                <div
                  className="py-16 flex flex-col items-center gap-3 text-center"
                  data-ocid="transactions.empty_state"
                >
                  <div className="w-14 h-14 rounded-full bg-muted/40 border border-border/40 flex items-center justify-center">
                    <ClockArrowUp className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      No transactions yet
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Your transaction history will appear here once you make a
                      transfer.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="transactions.table">
                    <TableHeader>
                      <TableRow className="border-border/30 hover:bg-transparent">
                        <TableHead className="text-xs text-muted-foreground font-medium whitespace-nowrap">
                          Date
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground font-medium">
                          Type
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground font-medium">
                          Sender Account
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground font-medium">
                          Receiver Account
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground font-medium text-right">
                          Amount
                        </TableHead>
                        <TableHead className="text-xs text-muted-foreground font-medium">
                          Status
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sorted.map((tx, i) => (
                        <TransactionRow
                          key={tx.id}
                          tx={tx}
                          myAccount={profile?.accountNumber ?? ""}
                          index={i}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
