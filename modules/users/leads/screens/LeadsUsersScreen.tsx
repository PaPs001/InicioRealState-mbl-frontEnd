import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Mail, MapPin, Phone, Search, Users } from "lucide-react-native";
import { icons, logos } from "@/assets";
import { generalColors, spacing, userColors } from "@/theme";
import { useLeadUsers } from "../hooks/useLeadUsers";
import { useAdvisorProfilePhoto } from "../hooks/useAdvisorProfilePhoto";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import type { UsersInformationResponse } from "../types/leads.response";
import { styles } from "./styles/LeadsUsers.Styles";

type AdvisorListItem =
  | { type: "controls"; key: string }
  | { type: "user"; key: string; user: UsersInformationResponse };

export default function LeadsUsersScreen() {
  const { users, loading, error, reload, canView } = useLeadUsers();
  const { currentUser } = useSessionDomain();
  const ownUserId = currentUser?.id;
  const [search, setSearch] = useState("");
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es-MX");
    if (!query) return users;
    return users.filter((user) =>
      [user.name, user.email, user.phone].some((value) =>
        value?.toLocaleLowerCase("es-MX").includes(query),
      ),
    );
  }, [users, search]);
  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/userCoordinator");
  const listItems = useMemo<AdvisorListItem[]>(
    () => [
      { type: "controls", key: "controls" },
      ...filteredUsers.map((user) => ({
        type: "user" as const,
        key: `user-${user._id}`,
        user,
      })),
    ],
    [filteredUsers],
  );

  const introduction = (
    <View>
      <View style={styles.logoWrap}>
        <Pressable
          onPress={goBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <icons.BackButton />
        </Pressable>
        <logos.irsPrincipal />
      </View>
      <View style={styles.header}>
        <Text style={styles.title}>Seguimientos de leads</Text>
        <Text style={styles.subtitle}>
          Consulta y da seguimiento a los leads de tu equipo
        </Text>
      </View>
    </View>
  );

  const controls = (
        <View style={styles.stickyControls}>
          <View style={styles.search}>
            <Search size={spacing.section} color={generalColors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
              placeholder="Buscar asesor..."
              accessibilityLabel="Buscar asesor..."
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.ownLeadsCard,
              pressed && styles.ownLeadsPressed,
              !ownUserId && styles.ownLeadsDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Ver mis leads"
            accessibilityHint="Consulta el seguimiento de tus leads"
            accessibilityState={{ disabled: !ownUserId }}
            disabled={!ownUserId}
            onPress={() => {
              if (!ownUserId) return;
              router.push({
                pathname: "/userCoordinator/lead-tracking/overview",
                params: {
                  userId: ownUserId,
                  userName: currentUser?.name || "Mis leads",
                },
              });
            }}
          >
            <Users size={spacing.screen} color={userColors.coordinator.primaryDark} />
            <View style={styles.ownLeadsDetails}>
              <Text style={styles.ownLeadsTitle}>Ver mis leads</Text>
              <Text style={styles.ownLeadsSubtitle}>
                Consulta el seguimiento de tus leads.
              </Text>
            </View>
            <Text style={styles.ownLeadsArrow}>›</Text>
          </Pressable>
          <View style={styles.teamHeader}>
            <Text
              style={styles.teamTitle}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              Equipo de asesores
            </Text>
            <View style={styles.countBadge}>
              <Text style={styles.count}>
                {filteredUsers.length}{" "}
                {filteredUsers.length === 1 ? "usuario" : "usuarios"}
              </Text>
            </View>
          </View>
          {error ? (
            <View style={styles.feedback} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
              <Pressable
                onPress={() => void reload()}
                accessibilityRole="button"
                disabled={loading}
              >
                <Text style={styles.retry}>Reintentar</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {!canView ? (
        <>
          {introduction}
          <View style={styles.state}>
            <Users size={spacing.screenLarge} color={generalColors.textMuted} />
            <Text style={styles.stateText}>
              Inicia sesión como coordinador para consultar los usuarios.
            </Text>
          </View>
        </>
      ) : (
          <FlatList<AdvisorListItem>
            data={listItems}
            keyExtractor={(item) => item.key}
            ListHeaderComponent={introduction}
            stickyHeaderIndices={[1]}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={() => void reload()}
                tintColor={userColors.coordinator.primaryDark}
              />
            }
            renderItem={({ item }) => item.type === "controls" ? controls : (
              <View style={styles.userRow}>
                <UserCard user={item.user} />
              </View>
            )}
            ListFooterComponent={filteredUsers.length === 0 ? (
              <View style={styles.state}>
                {loading ? (
                  <ActivityIndicator
                    color={userColors.coordinator.primaryDark}
                    accessibilityLabel="Cargando usuarios"
                  />
                ) : (
                  <Users size={spacing.screenLarge} color={generalColors.textMuted} />
                )}
                <Text style={styles.stateText}>
                  {loading
                    ? "Cargando usuarios…"
                    : error
                      ? "Desliza hacia abajo o presiona Reintentar."
                      : search.trim()
                        ? "No se encontraron usuarios con esa búsqueda."
                        : "No hay usuarios disponibles."}
                </Text>
              </View>
            ) : null}
          />
      )}
    </SafeAreaView>
  );
}

function UserCard({ user }: { user: UsersInformationResponse }) {
  const photo = useAdvisorProfilePhoto(user);
  const [failedPhoto, setFailedPhoto] = useState<string | undefined>();
  const initials =
    (user.name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";
  return (
    <Pressable
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Ver seguimiento de ${user.name || "usuario"}`}
      onPress={() =>
        router.push({
          pathname: "/userCoordinator/lead-tracking/overview",
          params: { userId: user._id, userName: user.name },
        })
      }
    >
      <View style={styles.avatar}>
        {photo && failedPhoto !== photo ? (
          <Image
            source={{ uri: photo }}
            style={styles.photo}
            onError={() => setFailedPhoto(photo)}
            accessibilityLabel={`Foto de ${user.name || "usuario"}`}
          />
        ) : (
          <Text style={styles.initials}>{initials}</Text>
        )}
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{user.name || "Usuario sin nombre"}</Text>
        {user.email ? (
          <View style={styles.contact}>
            <Mail size={spacing.xl} color={generalColors.textMuted} />
            <Text style={styles.contactText}>{user.email}</Text>
          </View>
        ) : null}
        {user.phone ? (
          <View style={styles.contact}>
            <Phone size={spacing.xl} color={generalColors.textMuted} />
            <Text style={styles.contactText}>{user.phone}</Text>
          </View>
        ) : null}
        {user.country ? (
          <View style={styles.contact}>
            <MapPin size={spacing.xl} color={generalColors.textMuted} />
            <Text style={styles.contactText}>{user.country}</Text>
          </View>
        ) : null}
        {!user.email && !user.phone && !user.country ? (
          <Text style={styles.contactText}>Sin datos de contacto</Text>
        ) : null}
      </View>
      <Text style={styles.userMetricsLink}>›</Text>
    </Pressable>
  );
}
