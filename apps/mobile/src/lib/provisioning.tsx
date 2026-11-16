import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface ProvisioningContextValue {
  /**
   * True while a signed-in user still needs a local profile. The root
   * navigator keeps the auth screens mounted while this is set so a failed
   * provisioning attempt can show its error and be retried.
   */
  isPending: boolean;
  error: string | null;
  /** Marks provisioning as in progress before the Clerk session goes live. */
  begin: () => void;
  /** Clears the pending state once the local profile exists. */
  complete: () => void;
  /** Records a provisioning failure and keeps the auth screens mounted. */
  fail: (message: string) => void;
}

const ProvisioningContext = createContext<ProvisioningContextValue | null>(
  null,
);

export function ProvisioningProvider({ children }: { children: ReactNode }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const begin = useCallback(() => {
    setError(null);
    setIsPending(true);
  }, []);

  const complete = useCallback(() => {
    setError(null);
    setIsPending(false);
  }, []);

  const fail = useCallback((message: string) => {
    setError(message);
  }, []);

  const value = useMemo(
    () => ({ isPending, error, begin, complete, fail }),
    [isPending, error, begin, complete, fail],
  );

  return (
    <ProvisioningContext.Provider value={value}>
      {children}
    </ProvisioningContext.Provider>
  );
}

export function useProvisioning(): ProvisioningContextValue {
  const context = useContext(ProvisioningContext);

  if (!context) {
    throw new Error("useProvisioning must be used within ProvisioningProvider");
  }

  return context;
}
