import { useState } from "react";
import Transactions from "./Transactions";
import Categories from "./Categories";

export default function Tabs() {
  const [activeTab, setActiveTab] = useState<"transactions" | "categories">(
    "transactions"
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1
        className="text-3xl font-bold mb-6 text-center 
                    bg-clip-text text-transparent 
                    bg-gradient-to-r from-purple-400 via-pink-500 to-purple-700 
                  dark:from-purple-300 dark:via-pink-400 dark:to-purple-500"
      >
        Wallet Wizard
      </h1>

      {/* Tabs Buttons */}
      <div className="flex justify-center mb-6">
        <button
          onClick={() => setActiveTab("transactions")}
          className={`px-4 py-2 font-semibold border-b-2 ${
            activeTab === "transactions"
              ? "border-blue-500 text-blue-500"
              : "border-transparent text-gray-500"
          }`}
        >
          Transactions
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`ml-4 px-4 py-2 font-semibold border-b-2 ${
            activeTab === "categories"
              ? "border-blue-500 text-blue-500"
              : "border-transparent text-gray-500"
          }`}
        >
          Categories
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === "transactions" && <Transactions />}
        {activeTab === "categories" && <Categories />}
      </div>
    </div>
  );
}
