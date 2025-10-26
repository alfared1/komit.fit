import OrderedMap "mo:base/OrderedMap";
import Principal "mo:base/Principal";
import Nat "mo:base/Nat";
import Array "mo:base/Array";

module {
  type OldActor = {
    challenges : OrderedMap.Map<Nat, {
      id : Nat;
      title : Text;
      description : Text;
      rules : Text;
      stakeAmount : Nat;
      durationDays : Nat;
      startTime : Int;
      endTime : Int;
      creator : Text;
      participants : [Text];
      status : Text;
      prizePool : Nat;
    }>;
    participants : OrderedMap.Map<Text, {
      userId : Text;
      challengeId : Nat;
      checkIns : [{
        day : Nat;
        timestamp : Int;
      }];
      joinedAt : Int;
      hasCompleted : Bool;
    }>;
    nextChallengeId : Nat;
  };

  type NewActor = {
    challenges : OrderedMap.Map<Nat, {
      id : Nat;
      title : Text;
      description : Text;
      rules : Text;
      stakeAmount : Nat;
      durationDays : Nat;
      startTime : Int;
      endTime : Int;
      creator : Principal;
      participants : [Principal];
      status : Text;
      prizePool : Nat;
    }>;
    participants : OrderedMap.Map<Principal, {
      userId : Principal;
      challengeId : Nat;
      checkIns : [{
        day : Nat;
        timestamp : Int;
      }];
      joinedAt : Int;
      hasCompleted : Bool;
    }>;
    userProfiles : OrderedMap.Map<Principal, {
      name : Text;
    }>;
    nextChallengeId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let challengeMap = OrderedMap.Make<Nat>(Nat.compare);
    let participantMap = OrderedMap.Make<Principal>(Principal.compare);
    let principalMap = OrderedMap.Make<Principal>(Principal.compare);

    let challenges = challengeMap.map<{
      id : Nat;
      title : Text;
      description : Text;
      rules : Text;
      stakeAmount : Nat;
      durationDays : Nat;
      startTime : Int;
      endTime : Int;
      creator : Text;
      participants : [Text];
      status : Text;
      prizePool : Nat;
    }, {
      id : Nat;
      title : Text;
      description : Text;
      rules : Text;
      stakeAmount : Nat;
      durationDays : Nat;
      startTime : Int;
      endTime : Int;
      creator : Principal;
      participants : [Principal];
      status : Text;
      prizePool : Nat;
    }>(old.challenges, func(_id, oldChallenge) {
      {
        oldChallenge with
        creator = Principal.fromText(oldChallenge.creator);
        participants = Array.map<Text, Principal>(oldChallenge.participants, Principal.fromText);
      };
    });

    let participants = participantMap.empty<{
      userId : Principal;
      challengeId : Nat;
      checkIns : [{
        day : Nat;
        timestamp : Int;
      }];
      joinedAt : Int;
      hasCompleted : Bool;
    }>();

    let userProfiles = principalMap.empty<{
      name : Text;
    }>();

    {
      challenges;
      participants;
      userProfiles;
      nextChallengeId = old.nextChallengeId;
    };
  };
};

