import Text "mo:core/Text";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserProfile = {
    principal : Text;
    name : Text;
    email : Text;
    phone : Text;
    accountNumber : Text;
    balance : Float;
    role : Text;
    status : Text;
    createdAt : Int;
  };

  module UserProfile {
    public func compareByBalance(a : UserProfile, b : UserProfile) : Order.Order {
      Float.compare(a.balance, b.balance);
    };
  };

  type Transaction = {
    id : Text;
    senderAccount : Text;
    receiverAccount : Text;
    amount : Float;
    transactionType : Text;
    status : Text;
    createdAt : Int;
  };

  module Transaction {
    public func compareByAmount(a : Transaction, b : Transaction) : Order.Order {
      Float.compare(a.amount, b.amount);
    };
  };

  var nextAccountNumber = 1000000000; // 10-digit starting point
  let usersByPrincipal = Map.empty<Text, UserProfile>(); // Principal Text to UserProfile
  var transactions : [Transaction] = [];
  var adminSeeded = false;

  public shared ({ caller }) func seedAdminUser() : async () {
    if (adminSeeded) {
      Runtime.trap("Admin user already seeded");
    };

    let principalText = caller.toText();
    let adminProfile : UserProfile = {
      principal = principalText;
      name = "Admin";
      email = "admin@bank.com";
      phone = "000-000-0000";
      accountNumber = "0000000000";
      balance = 0.0;
      role = "admin";
      status = "active";
      createdAt = Time.now();
    };
    usersByPrincipal.add(principalText, adminProfile);
    AccessControl.assignRole(accessControlState, caller, caller, #admin);
    adminSeeded := true;
  };

  public shared ({ caller }) func registerUser(name : Text, email : Text, phone : Text) : async UserProfile {
    let principalText = caller.toText();
    if (usersByPrincipal.containsKey(principalText)) {
      Runtime.trap("User already exists");
    };

    let accountNumberText = nextAccountNumber.toText();
    let userProfile : UserProfile = {
      principal = principalText;
      name;
      email;
      phone;
      accountNumber = accountNumberText;
      balance = 0.0;
      role = "user";
      status = "active";
      createdAt = Time.now();
    };

    usersByPrincipal.add(principalText, userProfile);
    AccessControl.assignRole(accessControlState, caller, caller, #user);
    nextAccountNumber += 1;
    userProfile;
  };

  public query ({ caller }) func getMyProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };

    let principalText = caller.toText();
    switch (usersByPrincipal.get(principalText)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func updateProfile(name : Text, phone : Text) : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    let principalText = caller.toText();
    switch (usersByPrincipal.get(principalText)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?oldProfile) {
        if (oldProfile.status != "active") {
          Runtime.trap("Account is blocked");
        };

        let newProfile : UserProfile = {
          principal = principalText;
          name;
          email = oldProfile.email;
          phone;
          accountNumber = oldProfile.accountNumber;
          balance = oldProfile.balance;
          role = oldProfile.role;
          status = oldProfile.status;
          createdAt = oldProfile.createdAt;
        };
        usersByPrincipal.add(principalText, newProfile);
        newProfile;
      };
    };
  };

  public shared ({ caller }) func transfer(receiverAccountNumber : Text, amount : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can transfer funds");
    };

    if (amount <= 0.0) { Runtime.trap("Amount must be positive") };
    let principalText = caller.toText();

    let senderProfile = switch (usersByPrincipal.get(principalText)) {
      case (null) { Runtime.trap("Sender not found") };
      case (?profile) { profile };
    };

    if (senderProfile.status != "active") {
      Runtime.trap("Account is blocked");
    };

    if (senderProfile.balance < amount) {
      Runtime.trap("Insufficient balance");
    };

    let receiverProfile = usersByPrincipal.values().find(func(p) { p.accountNumber == receiverAccountNumber });
    switch (receiverProfile) {
      case (null) { Runtime.trap("Receiver not found") };
      case (?receiver) {
        if (receiver.status != "active") {
          Runtime.trap("Receiver account is blocked");
        };

        let updatedSender : UserProfile = {
          principal = senderProfile.principal;
          name = senderProfile.name;
          email = senderProfile.email;
          phone = senderProfile.phone;
          accountNumber = senderProfile.accountNumber;
          balance = senderProfile.balance - amount;
          role = senderProfile.role;
          status = senderProfile.status;
          createdAt = senderProfile.createdAt;
        };

        let updatedReceiver : UserProfile = {
          principal = receiver.principal;
          name = receiver.name;
          email = receiver.email;
          phone = receiver.phone;
          accountNumber = receiver.accountNumber;
          balance = receiver.balance + amount;
          role = receiver.role;
          status = receiver.status;
          createdAt = receiver.createdAt;
        };

        usersByPrincipal.add(principalText, updatedSender);
        usersByPrincipal.add(receiver.principal, updatedReceiver);

        let transaction : Transaction = {
          id = (transactions.size() + 1).toText();
          senderAccount = senderProfile.accountNumber;
          receiverAccount = receiverAccountNumber;
          amount;
          transactionType = "transfer";
          status = "completed";
          createdAt = Time.now();
        };

        transactions := transactions.concat([transaction]);
      };
    };
  };

  public query ({ caller }) func getMyTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };

    let principalText = caller.toText();
    let profile = switch (usersByPrincipal.get(principalText)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };

    if (profile.status != "active") {
      Runtime.trap("Account is blocked");
    };

    transactions.filter(
      func(t) { t.senderAccount == profile.accountNumber or t.receiverAccount == profile.accountNumber }
    );
  };

  public query ({ caller }) func getDashboard() : async {
    profile : UserProfile;
    last5Transactions : [Transaction];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard");
    };

    let principalText = caller.toText();
    let profile = switch (usersByPrincipal.get(principalText)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };

    if (profile.status != "active") {
      Runtime.trap("Account is blocked");
    };

    let allTransactions = transactions;
    let userTransactions = allTransactions.filter(
      func(t) { t.senderAccount == profile.accountNumber or t.receiverAccount == profile.accountNumber }
    );

    let userTransactionsIter = userTransactions.values();
    let last5TransactionsIter = userTransactionsIter.enumerate().take(5);
    let last5Transactions = last5TransactionsIter.map(func((_, t)) { t }).toArray();

    {
      profile;
      last5Transactions;
    };
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    usersByPrincipal.values().toArray().sort(UserProfile.compareByBalance);
  };

  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    transactions.sort(Transaction.compareByAmount);
  };

  public shared ({ caller }) func setUserStatus(userId : Text, newStatus : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    if (newStatus != "active" and newStatus != "blocked") {
      Runtime.trap("Invalid status. Must be 'active' or 'blocked'");
    };

    switch (usersByPrincipal.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) {
        let updatedProfile : UserProfile = {
          principal = profile.principal;
          name = profile.name;
          email = profile.email;
          phone = profile.phone;
          accountNumber = profile.accountNumber;
          balance = profile.balance;
          role = profile.role;
          status = newStatus;
          createdAt = profile.createdAt;
        };
        usersByPrincipal.add(userId, updatedProfile);
      };
    };
  };

  // Required frontend integration functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    usersByPrincipal.get(caller.toText());
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    usersByPrincipal.get(user.toText());
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    let principalText = caller.toText();
    let existingProfile = usersByPrincipal.get(principalText);

    switch (existingProfile) {
      case (null) { Runtime.trap("Profile not found") };
      case (?existing) {
        if (existing.status != "active") {
          Runtime.trap("Account is blocked");
        };

        // Preserve critical fields that shouldn't be modified via this function
        let updatedProfile : UserProfile = {
          principal = principalText;
          name = profile.name;
          email = profile.email;
          phone = profile.phone;
          accountNumber = existing.accountNumber;
          balance = existing.balance;
          role = existing.role;
          status = existing.status;
          createdAt = existing.createdAt;
        };
        usersByPrincipal.add(principalText, updatedProfile);
      };
    };
  };
};
