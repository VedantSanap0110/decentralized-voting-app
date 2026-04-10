// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Voting {
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    address public admin;
    uint256 public votingStart;
    uint256 public votingEnd;
    
    mapping(address => bool) public voters;
    Candidate[] public candidates;

    event CandidateAdded(uint256 indexed candidateId, string name);
    event VoteCast(address indexed voter, uint256 indexed candidateId);
    event VotingSessionStarted(uint256 start, uint256 end);
    event VotingSessionEnded(uint256 end);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyDuringVoting() {
        require(block.timestamp >= votingStart && block.timestamp < votingEnd, "Voting is not active");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function addCandidate(string memory _name) public onlyAdmin {
        require(votingStart == 0 || block.timestamp < votingStart, "Cannot add candidates after voting has started");
        uint256 candidateId = candidates.length;
        candidates.push(Candidate({
            id: candidateId,
            name: _name,
            voteCount: 0
        }));
        emit CandidateAdded(candidateId, _name);
    }

    function startVotingSession(uint256 durationInMinutes) public onlyAdmin {
        require(votingStart == 0, "Voting session already configured");
        votingStart = block.timestamp;
        votingEnd = block.timestamp + (durationInMinutes * 1 minutes);
        emit VotingSessionStarted(votingStart, votingEnd);
    }

    function endVotingSession() public onlyAdmin {
        require(votingStart != 0 && block.timestamp < votingEnd, "Voting not active or already ended");
        votingEnd = block.timestamp;
        emit VotingSessionEnded(votingEnd);
    }

    function vote(uint256 _candidateId) public onlyDuringVoting {
        require(!voters[msg.sender], "You have already voted");
        require(_candidateId < candidates.length, "Invalid candidate ID");

        voters[msg.sender] = true;
        candidates[_candidateId].voteCount += 1;

        emit VoteCast(msg.sender, _candidateId);
    }

    function getAllCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }

    function getWinner() public view returns (Candidate memory winner) {
        require(block.timestamp >= votingEnd, "Voting is still active");
        require(candidates.length > 0, "No candidates available");

        uint256 winningVoteCount = 0;
        uint256 winningIndex = 0;

        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > winningVoteCount) {
                winningVoteCount = candidates[i].voteCount;
                winningIndex = i;
            }
        }

        return candidates[winningIndex];
    }
}
