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

let realServiceImpl: AccountService | null = null;

export function registerRealAccountService(service: AccountService) {
  realServiceImpl = service;
}

export function getAccountService(): AccountService {
  if (isMockModeEnabled() || !realServiceImpl) {
    return mockAccountService;
  }
  return realServiceImpl;
}
