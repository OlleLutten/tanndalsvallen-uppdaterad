import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { AuthProvider, useAuth } from "@/hooks/useAuth";

const mock = vi.hoisted(() => ({
  onAuthStateChange: vi.fn(),
  from: vi.fn(),
  unsubscribe: vi.fn(),
  maybeSingle: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { onAuthStateChange: mock.onAuthStateChange },
    from: mock.from,
  },
}));

type RoleResult = { data: { role: string } | null; error: Error | null };
let emit: (event: AuthChangeEvent, session: Session | null) => void;

function session(id: string) {
  return { user: { id } } as Session;
}

function deferredRole() {
  let resolve!: (value: RoleResult) => void;
  const promise = new Promise<RoleResult>((done) => { resolve = done; });
  return { promise, resolve };
}

beforeEach(() => {
  vi.clearAllMocks();
  mock.onAuthStateChange.mockImplementation((callback) => {
    emit = callback;
    return { data: { subscription: { unsubscribe: mock.unsubscribe } } };
  });
  const query = { eq: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), maybeSingle: mock.maybeSingle };
  mock.from.mockReturnValue(query);
});

afterEach(cleanup);

describe("Admin authentication", () => {
  it("waits for the role instead of denying access while the request is pending", async () => {
    const role = deferredRole();
    mock.maybeSingle.mockReturnValueOnce(role.promise);
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    act(() => emit("INITIAL_SESSION", session("admin")));
    expect(result.current.loading).toBe(true);
    expect(result.current.isAdmin).toBe(false);
    await waitFor(() => expect(mock.maybeSingle).toHaveBeenCalledOnce());
    await act(async () => role.resolve({ data: { role: "admin" }, error: null }));
    expect(result.current.loading).toBe(false);
    expect(result.current.isAdmin).toBe(true);
    act(() => emit("TOKEN_REFRESHED", session("admin")));
    expect(result.current.isAdmin).toBe(true);
    expect(result.current.loading).toBe(false);
  });

  it("denies missing roles and failed lookups", async () => {
    mock.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    mock.maybeSingle.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    act(() => emit("INITIAL_SESSION", session("guest")));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAdmin).toBe(false);
    act(() => emit("SIGNED_IN", session("another")));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAdmin).toBe(false);
  });

  it("discards a stale admin response after changing account or logging out", async () => {
    const adminRole = deferredRole();
    mock.maybeSingle.mockReturnValueOnce(adminRole.promise);
    mock.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    act(() => emit("INITIAL_SESSION", session("admin")));
    await waitFor(() => expect(mock.maybeSingle).toHaveBeenCalledOnce());
    act(() => emit("SIGNED_OUT", null));
    expect(result.current.user).toBeNull();
    expect(result.current.isAdmin).toBe(false);
    act(() => emit("SIGNED_IN", session("guest")));
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => adminRole.resolve({ data: { role: "admin" }, error: null }));
    expect(result.current.user?.id).toBe("guest");
    expect(result.current.isAdmin).toBe(false);
  });
});
