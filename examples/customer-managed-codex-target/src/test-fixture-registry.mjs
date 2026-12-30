import { readFileSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";

function parseJSON(filePath) {
  try {
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(`cannot load customer test fixture registry file ${path.basename(filePath)}: ${error.message}`);
  }
}

function clone(value) {
  return structuredClone(value);
}

function validateProfile(profileRef, profile) {
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    throw new Error(`test profile ${profileRef} must be an object`);
  }
  for (const name of ["target_id", "case_id", "fixture_ref", "verifier_id", "oracle_contract_id"]) {
    if (typeof profile[name] !== "string" || !profile[name].trim()) {
      throw new Error(`test profile ${profileRef} requires ${name}`);
    }
  }
}

function validateFixture(fixture) {
  if (fixture?.schema_version !== "customer-test-fixture-v1") {
    throw new Error("customer test fixture schema_version must be customer-test-fixture-v1");
  }
  if (typeof fixture.fixture_ref !== "string" || typeof fixture.case_id !== "string") {
    throw new Error("customer test fixture requires fixture_ref and case_id");
  }
  if (!fixture.state || typeof fixture.state !== "object" || !fixture.oracle || typeof fixture.oracle !== "object") {
    throw new Error(`customer test fixture ${fixture.fixture_ref} requires state and oracle`);
  }
}

export class CustomerFixtureRegistry {
  constructor({ profiles, fixtures }) {
    this.profiles = new Map(Object.entries(profiles || {}));
    this.fixtures = new Map(Object.entries(fixtures || {}));
    if (this.profiles.size === 0 || this.fixtures.size === 0) {
      throw new Error("customer test fixture registry must not be empty");
    }
    for (const [profileRef, profile] of this.profiles) {
      validateProfile(profileRef, profile);
      const fixture = this.fixtures.get(profile.fixture_ref);
      if (!fixture) throw new Error(`test profile ${profileRef} references an unknown fixture`);
      validateFixture(fixture);
      if (fixture.case_id !== profile.case_id) {
        throw new Error(`test profile ${profileRef} and fixture case_id do not match`);
      }
    }
  }

  resolve(profileRef, fixtureRef, caseID) {
    const profile = this.profiles.get(profileRef);
    if (!profile) throw new Error("server-side test profile ref not found");
    if (profile.fixture_ref !== fixtureRef) throw new Error("fixture ref is not allowed by the server-side test profile");
    if (profile.case_id !== caseID) throw new Error("case id is not allowed by the server-side test profile");
    const fixture = this.fixtures.get(fixtureRef);
    if (!fixture || fixture.case_id !== caseID) throw new Error("server-side fixture ref not found for case");
    return { profile: clone(profile), fixture: clone(fixture) };
  }
}

export function loadFixtureRegistry(profileRegistryPath, fixturesDirectory) {
  const profilePath = realpathSync(path.resolve(profileRegistryPath));
  const fixtureRoot = realpathSync(path.resolve(fixturesDirectory));
  const registry = parseJSON(profilePath);
  if (registry.schema_version !== "customer-test-profile-registry-v1") {
    throw new Error("customer test profile registry schema_version is invalid");
  }
  const fixtures = {};
  for (const name of readdirSync(fixtureRoot).filter((entry) => entry.endsWith(".fixture.json")).sort()) {
    const fixture = parseJSON(path.join(fixtureRoot, name));
    validateFixture(fixture);
    if (fixtures[fixture.fixture_ref]) throw new Error(`duplicate fixture ref ${fixture.fixture_ref}`);
    fixtures[fixture.fixture_ref] = fixture;
  }
  return new CustomerFixtureRegistry({ profiles: registry.profiles, fixtures });
}
