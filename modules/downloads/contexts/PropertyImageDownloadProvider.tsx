import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import { PropertyPhotosPermissionModal } from "../components/PropertyPhotosPermissionModal";
import { executePropertyImageDownload } from "../services/execute-property-image-download";
import { PropertyImageDownloadQueue } from "../services/property-image-download-queue";
import { PropertyImageDownloadQueueContext } from "./PropertyImageDownloadQueueContext";

export function PropertyImageDownloadProvider({ children }: PropsWithChildren) {
  const { authToken, currentUser } = useSessionDomain();
  const token = useRef(authToken);
  token.current = authToken;
  const [queue] = useState(
    () =>
      new PropertyImageDownloadQueue(
        executePropertyImageDownload,
        () => token.current,
      ),
  );
  const session = `${currentUser?.id ?? ""}:${!!authToken}`;
  const previousSession = useRef(session);
  useEffect(() => {
    if (previousSession.current !== session) queue.clear();
    previousSession.current = session;
  }, [queue, session]);
  useEffect(() => () => queue.clear(), [queue]);

  const getSnapshot = () => queue.getSnapshot(queue.getActivePropertyId());
  const active = useSyncExternalStore(
    queue.subscribe,
    getSnapshot,
    getSnapshot,
  );
  const activePropertyId = queue.getActivePropertyId();
  return (
    <PropertyImageDownloadQueueContext.Provider value={queue}>
      {children}
      <PropertyPhotosPermissionModal
        key={activePropertyId ?? "idle"}
        permission={active.permissionExplanation}
        onContinue={() => queue.confirmPermission(activePropertyId)}
        onCancel={() => queue.cancel(activePropertyId)}
      />
    </PropertyImageDownloadQueueContext.Provider>
  );
}
