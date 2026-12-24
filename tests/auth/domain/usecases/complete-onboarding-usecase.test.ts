import assert from "node:assert/strict";
import { test } from "node:test";
import { createCompleteOnboardingUseCase } from "@/features/auth/domain/usecases/complete-onboarding-usecase";
import { createUseCaseFixture, localProfile } from "./usecase-fixture";

test("completeOnboarding throws when setup is incomplete", async () => {
  const { profiles } = createUseCaseFixture();
  const completeOnboarding = createCompleteOnboardingUseCase(profiles);

  await assert.rejects(completeOnboarding(localProfile.id), {
    code: "setup-incomplete",
  });
});
