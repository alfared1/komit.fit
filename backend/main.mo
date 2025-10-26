import OrderedMap "mo:base/OrderedMap";
import Array "mo:base/Array";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Time "mo:base/Time";
import Iter "mo:base/Iter";
import Debug "mo:base/Debug";
import Principal "mo:base/Principal";
import Migration "migration";
import AccessControl "authorization/access-control";

(with migration = Migration.run)
actor KomitFit {
  public type ChallengeId = Nat;
  public type CheckIn = {
    day : Nat;
    timestamp : Time.Time;
  };

  public type Challenge = {
    id : ChallengeId;
    title : Text;
    description : Text;
    rules : Text;
    stakeAmount : Nat;
    durationDays : Nat;
    startTime : Time.Time;
    endTime : Time.Time;
    creator : Principal;
    participants : [Principal];
    status : Text; // "active", "completed", "expired"
    prizePool : Nat;
  };

  public type Participant = {
    userId : Principal;
    challengeId : ChallengeId;
    checkIns : [CheckIn];
    joinedAt : Time.Time;
    hasCompleted : Bool;
  };

  public type UserProfile = {
    name : Text;
    // Add more user metadata if needed
  };

  let accessControlState = AccessControl.initState();

  transient let challengeMap = OrderedMap.Make<ChallengeId>(Nat.compare);
  transient let participantMap = OrderedMap.Make<Principal>(Principal.compare);
  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);

  var challenges : OrderedMap.Map<ChallengeId, Challenge> = challengeMap.empty();
  var participants : OrderedMap.Map<Principal, Participant> = participantMap.empty();
  var userProfiles : OrderedMap.Map<Principal, UserProfile> = principalMap.empty();
  var nextChallengeId : ChallengeId = 1;

  // Initialize auth (first caller becomes admin, others become users)
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    principalMap.get(userProfiles, caller);
  };

  public query func getUserProfile(user : Principal) : async ?UserProfile {
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  public shared ({ caller }) func createChallenge(
    title : Text,
    description : Text,
    rules : Text,
    stakeAmount : Nat,
    durationDays : Nat,
  ) : async ChallengeId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can create challenges");
    };

    let now = Time.now();
    let challengeId = nextChallengeId;
    nextChallengeId += 1;

    let newChallenge : Challenge = {
      id = challengeId;
      title;
      description;
      rules;
      stakeAmount;
      durationDays;
      startTime = now;
      endTime = now + (durationDays * 24 * 60 * 60 * 1000000000);
      creator = caller;
      participants = [];
      status = "active";
      prizePool = 0;
    };

    challenges := challengeMap.put(challenges, challengeId, newChallenge);
    challengeId;
  };

  public shared ({ caller }) func joinChallenge(challengeId : ChallengeId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can join challenges");
    };

    switch (challengeMap.get(challenges, challengeId)) {
      case null { Debug.trap("Challenge not found") };
      case (?challenge) {
        if (challenge.status != "active") {
          Debug.trap("Challenge is not active");
        };

        let updatedParticipants = Array.append(challenge.participants, [caller]);
        let updatedPrizePool = challenge.prizePool + challenge.stakeAmount;

        let updatedChallenge : Challenge = {
          id = challenge.id;
          title = challenge.title;
          description = challenge.description;
          rules = challenge.rules;
          stakeAmount = challenge.stakeAmount;
          durationDays = challenge.durationDays;
          startTime = challenge.startTime;
          endTime = challenge.endTime;
          creator = challenge.creator;
          participants = updatedParticipants;
          status = challenge.status;
          prizePool = updatedPrizePool;
        };

        challenges := challengeMap.put(challenges, challengeId, updatedChallenge);

        let newParticipant : Participant = {
          userId = caller;
          challengeId;
          checkIns = [];
          joinedAt = Time.now();
          hasCompleted = false;
        };

        participants := participantMap.put(participants, caller, newParticipant);
      };
    };
  };

  public shared ({ caller }) func checkIn(challengeId : ChallengeId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can check in");
    };

    switch (participantMap.get(participants, caller)) {
      case null { Debug.trap("Participant not found") };
      case (?participant) {
        if (participant.challengeId != challengeId) {
          Debug.trap("Participant not in this challenge");
        };

        let today = Time.now();
        let dayCount = Array.size(participant.checkIns) + 1;

        let newCheckIn : CheckIn = {
          day = dayCount;
          timestamp = today;
        };

        let updatedCheckIns = Array.append(participant.checkIns, [newCheckIn]);

        let updatedParticipant : Participant = {
          userId = participant.userId;
          challengeId = participant.challengeId;
          checkIns = updatedCheckIns;
          joinedAt = participant.joinedAt;
          hasCompleted = dayCount >= 30;
        };

        participants := participantMap.put(participants, caller, updatedParticipant);
      };
    };
  };

  public query func getAllChallenges() : async [Challenge] {
    Iter.toArray(challengeMap.vals(challenges));
  };

  public query func getChallenge(challengeId : ChallengeId) : async ?Challenge {
    challengeMap.get(challenges, challengeId);
  };

  public query ({ caller }) func getUserChallenges() : async [Challenge] {
    let userChallenges = Array.filter<Challenge>(
      Iter.toArray(challengeMap.vals(challenges)),
      func(challenge) {
        Array.find<Principal>(challenge.participants, func(p) { p == caller }) != null;
      },
    );
    userChallenges;
  };

  public query ({ caller }) func getParticipant() : async ?Participant {
    participantMap.get(participants, caller);
  };
};

