import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    status: string;
    principal: string;
    balance: number;
    name: string;
    createdAt: bigint;
    role: string;
    email: string;
    accountNumber: string;
    phone: string;
}
export interface Transaction {
    id: string;
    status: string;
    transactionType: string;
    createdAt: bigint;
    receiverAccount: string;
    amount: number;
    senderAccount: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboard(): Promise<{
        last5Transactions: Array<Transaction>;
        profile: UserProfile;
    }>;
    getMyProfile(): Promise<UserProfile>;
    getMyTransactions(): Promise<Array<Transaction>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerUser(name: string, email: string, phone: string): Promise<UserProfile>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedAdminUser(): Promise<void>;
    setUserStatus(userId: string, newStatus: string): Promise<void>;
    transfer(receiverAccountNumber: string, amount: number): Promise<void>;
    updateProfile(name: string, phone: string): Promise<UserProfile>;
}
