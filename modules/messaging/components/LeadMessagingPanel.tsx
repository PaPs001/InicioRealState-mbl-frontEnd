import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  AudioLinesIcon,
  NotebookTabs,
  Send,
  Star,
  UploadCloud,
} from "lucide-react-native";
import { useConversation } from "../hooks/useConversation";
import { textSize } from "@/theme/typography";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { FollowingTimelineCard } from "@/modules/users/leads/components/FollowingTimelineCard";
import type { FollowingImagePreview } from "@/modules/users/leads/components/FollowingImageAttachment";
import { FollowingImagePreviewModal } from "@/modules/users/leads/components/FollowingImagePreviewModal";
import { CreateLeadFollowingModal } from "@/modules/users/leads/components/CreateLeadFollowingModal";
import { styles as historyStyles } from "@/modules/users/leads/screens/styles/LeadsFollowingsScreen.styles";

type Props = {
  leadId: string;
  leadName: string;
  filter?: "all" | "messages" | "files";
  onMessageSent?: () => void;
};
type ConversationProps = Props & {
  userId: string;
  token: string | null;
  canSend: boolean;
};

const labels = {
  connecting: "Conectando…",
  connected: "En tiempo real",
  reconnecting: "Reconectando…",
  offline: "Sin conexión en tiempo real",
};

export function LeadMessagingPanel(props: Props) {
  const { currentUser, authToken, isCoordinator, isAgent } = useSessionDomain();
  const userId = authToken ? currentUser?.id || "" : "";
  const canSend =
    isCoordinator ||
    isAgent ||
    Boolean(
      currentUser?.roles?.some(
        (role) => role === "COORDINATOR" || role === "AGENT",
      ),
    );
  return (
    <Conversation
      key={`${userId}:${props.leadId}:${canSend}`}
      {...props}
      userId={userId}
      token={authToken}
      canSend={canSend}
    />
  );
}

function Conversation({
  userId,
  leadId,
  token,
  canSend,
  filter = "all",
  onMessageSent,
}: ConversationProps) {
  const conversation = useConversation(userId, leadId, canSend, token);
  const [draft, setDraft] = useState("");
  const [previewImages, setPreviewImages] = useState<FollowingImagePreview[]>(
    [],
  );
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [timelineStarts, setTimelineStarts] = useState<
    Partial<Record<"left" | "right", { id: string; y: number }>>
  >({});
  const scroll = useRef<ScrollView>(null);
  const followLatest = useRef(true);
  useEffect(() => {
    followLatest.current = true;
  }, [filter]);
  const ready = Boolean(userId && leadId);
  const visibleMessages = conversation.messages.filter((message) =>
    filter === "files"
      ? message.attachments.length > 0
      : filter === "messages"
        ? message.authorType === "app"
        : true,
  );
  const firstIncomingId = visibleMessages.find(
    (message) => message.authorId !== userId,
  )?.id;
  const firstOutgoingId = visibleMessages.find(
    (message) => message.authorId === userId,
  )?.id;
  const submit = async () => {
    followLatest.current = true;
    if (await conversation.send(draft)) {
      setDraft("");
      onMessageSent?.();
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      {!ready ? (
        <Text style={styles.error}>
          No se pudo identificar tu sesión o el lead seleccionado.
        </Text>
      ) : null}
      <ScrollView
        ref={scroll}
        style={historyStyles.followingsScroll}
        contentContainerStyle={[
          historyStyles.contentFollowingContainer,
          styles.timelineContent,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={100}
        onLayout={() => {
          if (followLatest.current)
            scroll.current?.scrollToEnd({ animated: true });
        }}
        onScroll={({ nativeEvent }) => {
          followLatest.current =
            nativeEvent.contentSize.height -
              nativeEvent.contentOffset.y -
              nativeEvent.layoutMeasurement.height <
            80;
        }}
        onContentSizeChange={() => {
          if (followLatest.current)
            scroll.current?.scrollToEnd({ animated: true });
        }}
      >
        {(["left", "right"] as const).map((side) => {
          const start = timelineStarts[side];
          const firstId = side === "left" ? firstIncomingId : firstOutgoingId;
          if (!start || start.id !== firstId) return null;
          return (
            <View
              key={side}
              pointerEvents="none"
              style={[
                styles.timelineRail,
                { top: start.y + 23 },
                side === "left" ? { left: 9 } : { right: 9 },
              ]}
            >
              <View
                style={[
                  historyStyles.timelineLine,
                  styles.fullHeightLine,
                  side === "left" ? { left: 3.5 } : { right: 3.5 },
                ]}
              />
              <View
                style={[
                  historyStyles.timelineLine,
                  styles.fullHeightLine,
                  side === "left" ? { left: 27.8 } : { right: 27.8 },
                ]}
              />
            </View>
          );
        })}
        {conversation.loading && !conversation.messages.length ? (
          <View style={styles.loadingContainer} accessibilityLiveRegion="polite">
            <ActivityIndicator color="#003129" />
            <Text style={styles.loadingText}>Cargando mensajes…</Text>
          </View>
        ) : null}
        {ready &&
        !conversation.loading &&
        !conversation.historyError &&
        !visibleMessages.length ? (
          <Text style={styles.status}>
            {filter === "files"
              ? "Todavía no hay archivos adjuntos."
              : "Todavía no hay seguimientos para este filtro."}
          </Text>
        ) : null}
        {visibleMessages.map((message) => (
          <FollowingTimelineCard
            key={message.id}
            following={{
              id: message.id,
              leadId: message.leadId,
              text: message.text,
              authorType: message.authorType || "",
              entryType: message.entryType,
              createdAt: message.createdAt || undefined,
              attachments: message.attachments,
            }}
            authToken={token}
            onOpenImages={setPreviewImages}
            alignment={message.authorId === userId ? "right" : "left"}
            onLayout={(event) => {
              const side = message.authorId === userId ? "right" : "left";
              if (
                message.id !==
                (side === "left" ? firstIncomingId : firstOutgoingId)
              )
                return;
              const y = event.nativeEvent.layout.y;
              setTimelineStarts((current) =>
                current[side]?.id === message.id && current[side]?.y === y
                  ? current
                  : { ...current, [side]: { id: message.id, y } },
              );
            }}
            authorLabel={
              message.authorId === userId ? "Tú" : message.authorName
            }
            publicationStatus={
              message.authorId === userId && message.authorType === "app"
                ? "Guardado"
                : undefined
            }
          />
        ))}
      </ScrollView>
      {conversation.historyError ? (
        <View style={styles.feedback}>
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {conversation.historyError}
          </Text>
        </View>
      ) : null}
      {conversation.sendError ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {conversation.sendError}
        </Text>
      ) : null}
      {canSend ? (
        <View style={historyStyles.buttonsContainer}>
          <View style={historyStyles.topButtonsContainer}>
            <Pressable
              style={historyStyles.buttonStyle}
              accessibilityRole="button"
              onPress={() => setIsNoteModalOpen(true)}
              disabled={!ready}
            >
              <NotebookTabs size={15} />
              <Text
                style={historyStyles.buttonText}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Agregar nota
              </Text>
            </Pressable>
            <Pressable
              style={[historyStyles.buttonStyle, styles.disabled]}
              disabled
              accessibilityRole="button"
              accessibilityState={{ disabled: true }}
            >
              <AudioLinesIcon size={15} />
              <Text
                style={historyStyles.buttonText}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Dictar audio
              </Text>
            </Pressable>
            <Pressable
              style={historyStyles.buttonStyle}
              accessibilityRole="button"
              onPress={() => setIsNoteModalOpen(true)}
              disabled={!ready}
            >
              <UploadCloud size={15} />
              <Text
                style={historyStyles.buttonText}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Subir imagen
              </Text>
            </Pressable>
            <Pressable
              style={[historyStyles.buttonStyle, styles.disabled]}
              disabled
              accessibilityRole="button"
              accessibilityState={{ disabled: true }}
            >
              <Star size={15} />
              <Text
                style={historyStyles.buttonText}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Asistente IA
              </Text>
            </Pressable>
          </View>
          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Escribe un mensaje…"
              multiline
              accessibilityLabel="Mensaje"
              onFocus={() => {
                followLatest.current = true;
                scroll.current?.scrollToEnd({ animated: true });
              }}
              editable={ready && !conversation.sending}
              style={styles.input}
            />
            <Pressable
              onPress={() => void submit()}
              disabled={!ready || !draft.trim() || conversation.sending}
              accessibilityRole="button"
              accessibilityLabel="Enviar mensaje"
              style={[
                styles.send,
                (!ready || !draft.trim() || conversation.sending) &&
                  styles.disabled,
              ]}
            >
              {conversation.sending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Send size={20} color="#fff" />
              )}
            </Pressable>
          </View>
        </View>
      ) : null}
      {isNoteModalOpen ? (
        <CreateLeadFollowingModal
          leadId={leadId}
          visible
          onClose={() => setIsNoteModalOpen(false)}
          onCreated={async () => {
            followLatest.current = true;
            await conversation.reload();
          }}
        />
      ) : null}
      <FollowingImagePreviewModal
        key={previewImages[0]?.uri || "closed"}
        images={previewImages}
        onClose={() => setPreviewImages([])}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0 },
  loadingContainer: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 96,
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 12,
  },
  loadingText: {
    fontSize: textSize.body,
    lineHeight: Math.ceil(textSize.body * 1.5),
    color: "#64716d",
    textAlign: "center",
    alignSelf: "stretch",
    flexShrink: 0,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  title: {
    fontSize: textSize.body,
    fontWeight: "700",
    color: "#003129",
    flexShrink: 1,
  },
  status: { fontSize: textSize.caption, color: "#64716d", flexShrink: 1 },
  timelineContent: { paddingHorizontal: 9, flexGrow: 1 },
  timelineRail: { position: "absolute", bottom: 0, width: 43 },
  fullHeightLine: { top: 0, bottom: 0 },
  composer: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    borderTopWidth: 1,
    borderColor: "#d4ddd7",
    paddingTop: 10,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 130,
    borderWidth: 1,
    borderColor: "#c4d1ca",
    borderRadius: 14,
    padding: 12,
    color: "#17382f",
    fontSize: textSize.body,
  },
  send: {
    backgroundColor: "#003129",
    borderRadius: 14,
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.4 },
  feedback: { gap: 6, paddingHorizontal: 12 },
  error: {
    color: "#9f3030",
    fontSize: textSize.caption,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});
