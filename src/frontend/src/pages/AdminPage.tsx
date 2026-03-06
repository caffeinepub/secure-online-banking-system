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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Navigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRightLeft,
  Database,
  Loader2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Transaction, UserProfile } from "../backend.d";
import Layout from "../components/Layout";
import {
  useAllTransactions,
  useAllUsers,
  useIsAdmin,
  useSeedAdmin,
  useSetUserStatus,
} from "../hooks/useQueries";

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

function UserRow({ user, index }: { user: UserProfile; index: number }) {
  const setUserStatus = useSetUserStatus();
  const isActive = user.status === "active";

  const handleToggle = async () => {
    try {
      await setUserStatus.mutateAsync({
        userId: user.principal,
        newStatus: isActive ? "blocked" : "active",
      });
      toast.success(`User ${isActive ? "blocked" : "unblocked"} successfully`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update user status",
      );
    }
  };

  return (
    <TableRow className="border-border/30 hover:bg-muted/20 transition-colors">
      <TableCell className="py-3.5">
        <div>
          <div className="text-sm font-medium text-foreground">{user.name}</div>
          <div className="text-xs text-muted-foreground">{user.email}</div>
        </div>
      </TableCell>
      <TableCell className="py-3.5 font-mono text-xs text-muted-foreground">
        {user.accountNumber}
      </TableCell>
      <TableCell className="py-3.5 font-semibold text-sm">
        {formatCurrency(user.balance)}
      </TableCell>
      <TableCell className="py-3.5">
        <Badge
          variant="outline"
          className={`text-xs capitalize ${
            user.role === "admin"
              ? "border-primary/40 text-primary bg-primary/10"
              : "border-muted-foreground/30 text-muted-foreground"
          }`}
        >
          {user.role}
        </Badge>
      </TableCell>
      <TableCell className="py-3.5">
        <Badge
          variant="outline"
          className={`text-xs ${
            isActive
              ? "border-success/40 text-success bg-success/10"
              : "border-destructive/40 text-destructive bg-destructive/10"
          }`}
        >
          {isActive ? "● Active" : "● Blocked"}
        </Badge>
      </TableCell>
      <TableCell className="py-3.5">
        <Button
          variant="outline"
          size="sm"
          className={`h-7 text-xs ${
            isActive
              ? "border-destructive/30 text-destructive hover:bg-destructive/10"
              : "border-success/30 text-success hover:bg-success/10"
          }`}
          onClick={handleToggle}
          disabled={setUserStatus.isPending}
          data-ocid={`admin.user_block_button.${index + 1}`}
        >
          {setUserStatus.isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : isActive ? (
            "Block"
          ) : (
            "Unblock"
          )}
        </Button>
      </TableCell>
    </TableRow>
  );
}

function TransactionRow({ tx }: { tx: Transaction; index: number }) {
  return (
    <TableRow className="border-border/30 hover:bg-muted/20 transition-colors">
      <TableCell className="py-3.5 font-mono text-xs text-muted-foreground max-w-[120px] truncate">
        {tx.id}
      </TableCell>
      <TableCell className="py-3.5 font-mono text-xs">
        {tx.senderAccount}
      </TableCell>
      <TableCell className="py-3.5 font-mono text-xs">
        {tx.receiverAccount}
      </TableCell>
      <TableCell className="py-3.5 font-semibold text-sm text-right">
        {formatCurrency(tx.amount)}
      </TableCell>
      <TableCell className="py-3.5 capitalize text-xs text-muted-foreground">
        {tx.transactionType}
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
      <TableCell className="py-3.5 text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(tx.createdAt)}
      </TableCell>
    </TableRow>
  );
}

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5"] as const;
const SKELETON_COLS_6 = ["c1", "c2", "c3", "c4", "c5", "c6"] as const;
const SKELETON_COLS_7 = ["c1", "c2", "c3", "c4", "c5", "c6", "c7"] as const;

function TableSkeleton({ cols }: { cols: number }) {
  const colKeys = cols === 7 ? SKELETON_COLS_7 : SKELETON_COLS_6;
  return (
    <div className="space-y-2 p-4">
      {SKELETON_ROWS.map((row) => (
        <div key={row} className="flex items-center gap-3 py-2">
          {colKeys.map((col) => (
            <Skeleton key={col} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: users = [], isLoading: usersLoading } = useAllUsers();
  const { data: allTransactions = [], isLoading: txLoading } =
    useAllTransactions();
  const seedAdmin = useSeedAdmin();

  const sortedTx = [...allTransactions].sort(
    (a, b) => Number(b.createdAt) - Number(a.createdAt),
  );

  const handleSeedAdmin = async () => {
    try {
      await seedAdmin.mutateAsync();
      toast.success("Admin user seeded successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to seed admin");
    }
  };

  if (adminLoading) {
    return (
      <Layout>
        <div className="p-8 flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <Layout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <motion.div
          className="mb-8 flex items-start justify-between gap-4"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Admin Access
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              System overview and user management
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="border-border/60 text-muted-foreground hover:text-foreground gap-2 flex-shrink-0"
            onClick={handleSeedAdmin}
            disabled={seedAdmin.isPending}
          >
            {seedAdmin.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Database className="w-3.5 h-3.5" />
            )}
            Seed Admin
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {[
            {
              label: "Total Users",
              value: users.length,
              icon: <Users className="w-4 h-4" />,
            },
            {
              label: "Active Users",
              value: users.filter((u) => u.status === "active").length,
              icon: <Users className="w-4 h-4 text-success" />,
            },
            {
              label: "Blocked Users",
              value: users.filter((u) => u.status === "blocked").length,
              icon: <AlertCircle className="w-4 h-4 text-destructive" />,
            },
            {
              label: "Total Transactions",
              value: allTransactions.length,
              icon: <ArrowRightLeft className="w-4 h-4" />,
            },
          ].map(({ label, value, icon }) => (
            <Card key={label} className="border-border/40 bg-card card-glow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  {icon}
                </div>
                <div className="font-display font-bold text-2xl text-foreground">
                  {value}
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Tabs defaultValue="users">
            <TabsList className="bg-muted/40 border border-border/40 mb-4">
              <TabsTrigger
                value="users"
                className="data-[state=active]:bg-card data-[state=active]:text-foreground gap-2"
                data-ocid="admin.users_tab"
              >
                <Users className="w-3.5 h-3.5" />
                Users
              </TabsTrigger>
              <TabsTrigger
                value="transactions"
                className="data-[state=active]:bg-card data-[state=active]:text-foreground gap-2"
                data-ocid="admin.transactions_tab"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Transactions
              </TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card className="border-border/40 bg-card card-glow">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base font-semibold">
                    Registered Users ({users.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {usersLoading ? (
                    <TableSkeleton cols={6} />
                  ) : users.length === 0 ? (
                    <div className="py-12 flex flex-col items-center gap-3 text-center">
                      <Users className="w-10 h-10 text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">
                        No users registered yet
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-border/30 hover:bg-transparent">
                            <TableHead className="text-xs text-muted-foreground">
                              User
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Account #
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Balance
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Role
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Status
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.map((user, i) => (
                            <UserRow
                              key={user.principal}
                              user={user}
                              index={i}
                            />
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Transactions Tab */}
            <TabsContent value="transactions">
              <Card className="border-border/40 bg-card card-glow">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base font-semibold">
                    All Transactions ({allTransactions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {txLoading ? (
                    <TableSkeleton cols={7} />
                  ) : sortedTx.length === 0 ? (
                    <div className="py-12 flex flex-col items-center gap-3 text-center">
                      <ArrowRightLeft className="w-10 h-10 text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">
                        No transactions recorded yet
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-border/30 hover:bg-transparent">
                            <TableHead className="text-xs text-muted-foreground">
                              ID
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Sender
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Receiver
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground text-right">
                              Amount
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Type
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Status
                            </TableHead>
                            <TableHead className="text-xs text-muted-foreground">
                              Date
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedTx.map((tx, i) => (
                            <TransactionRow key={tx.id} tx={tx} index={i} />
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </Layout>
  );
}
