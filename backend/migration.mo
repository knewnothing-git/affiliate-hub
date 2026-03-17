import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type OldWithdrawalRequest = {
    id : Nat;
    amount : Int;
    currency : Text;
    status : {
      #pending;
      #confirmed;
      #approved;
      #rejected;
      #completed;
    };
    timestamp : Int;
    confirmedAmount : ?Int;
  };

  type NewWithdrawalRequest = {
    id : Nat;
    amount : Int;
    currency : Text;
    status : {
      #pending;
      #confirmed;
      #approved;
      #rejected;
      #completed;
    };
    timestamp : Int;
    confirmedAmount : ?Int;
    approvedAmount : ?Int;
  };

  type OldActor = {
    withdrawalRequests : Map.Map<Principal, Map.Map<Nat, OldWithdrawalRequest>>;
  };

  type NewActor = {
    withdrawalRequests : Map.Map<Principal, Map.Map<Nat, NewWithdrawalRequest>>;
  };

  public func run(old : OldActor) : NewActor {
    let newWithdrawalRequests = old.withdrawalRequests.map<Principal, Map.Map<Nat, OldWithdrawalRequest>, Map.Map<Nat, NewWithdrawalRequest>>(
      func(_principal, oldRequests) {
        oldRequests.map<Nat, OldWithdrawalRequest, NewWithdrawalRequest>(
          func(_id, oldRequest) {
            { oldRequest with approvedAmount = null };
          }
        );
      }
    );
    { withdrawalRequests = newWithdrawalRequests };
  };
};
