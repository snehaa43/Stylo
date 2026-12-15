import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { resetMockStore } from "@/lib/mocks/store";

export interface AccountService {
  deleteAccount(confirmation: "DELETE"): Promise<{ message: string }>;
}

const mockAccountService: AccountService = {
  async deleteAccount() {
    resetMockStore();
    return {
      message:
        "Sample data reset in local mock mode. Connect Supabase to test real account, database, and storage deletion.",
    };
  },
};

const httpAccountService: AccountService = {
  async deleteAccount(confirmation) {
    return apiFetch<{ message: string }>("/api/account", {
      method: "DELETE",
      body: JSON.stringify({ confirmation }),
    });
  },
};

export function getAccountService(): AccountService {
  return isMockModeEnabled() ? mockAccountService : httpAccountService;
}
