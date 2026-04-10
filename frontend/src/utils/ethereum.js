import { ethers } from "ethers";
// Note: This relies on compiling the smart contracts and obtaining the ABI
// For development, we'll import a local ABI or mock one if it doesn't exist yet, 
// but we just built the smart contract so you will copy Voting.json from smart-contracts/artifacts after compiling.
import VotingABI from "./VotingABI.json";

// Replace with your deployed contract address after running deploy script
export const CONTRACT_ADDRESS = "0x5fbdb2315678afecb367f032d93f642f64180aa3"; 

export const connectWallet = async () => {
    if (!window.ethereum) {
        throw new Error("MetaMask is not installed!");
    }
    await window.ethereum.request({ method: "eth_requestAccounts" });
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return { provider, signer, address: signer.address };
};

export const getVotingContract = async (signerOrProvider) => {
    return new ethers.Contract(CONTRACT_ADDRESS, VotingABI.abi, signerOrProvider);
};
