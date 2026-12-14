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
import { useLeadUsers } from "../hooks/useLeadUsers";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import type { UsersInformationResponse } from "../types/leads.response";
import { styles } from "./styles/LeadsUsers.Styles";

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

  return (
    <SafeAreaView style={styles.safeArea}>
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
        <Text style={styles.title}>Usuarios de leads</Text>
        <Text style={styles.subtitle}>
          Consulta los usuarios disponibles para el seguimiento de leads.
        </Text>
      </View>
      {!canView ? (
        <View style={styles.state}>
          <Users size={32} color="#64716d" />
          <Text style={styles.stateText}>
            Inicia sesión como coordinador para consultar los usuarios.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.search}>
            <Search size={18} color="#64716d" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
              placeholder="Buscar por nombre, correo o teléfono"
              accessibilityLabel="Buscar usuarios"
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
            accessibilityLabel="Ver leads propios"
            accessibilityHint="Abre el seguimiento de los leads que tienes asignados"
            accessibilityState={{ disabled: !ownUserId }}
            disabled={!ownUserId}
            onPress={() => {
              if (!ownUserId) return;
              router.push({
                pathname: "/userCoordinator/lead-tracking/overview",
                params: { userId: ownUserId, userName: currentUser?.name || "Mis leads" },
              });
            }}
          >
            <Users size={22} color="#003129" />
            <View style={styles.ownLeadsDetails}>
              <Text style={styles.ownLeadsTitle}>Ver leads propios</Text>
              <Text style={styles.ownLeadsSubtitle}>
                Consulta el seguimiento de tus leads asignados.
              </Text>
            </View>
            <Text style={styles.ownLeadsArrow}>›</Text>
          </Pressable>
          <Text style={styles.count}>
            {filteredUsers.length}{" "}
            {filteredUsers.length === 1 ? "usuario" : "usuarios"}
          </Text>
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
          <FlatList
            data={filteredUsers}
            keyExtractor={(user) => user._id}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={() => void reload()}
                tintColor="#003129"
              />
            }
            renderItem={({ item }) => <UserCard user={item} />}
            ListEmptyComponent={
              <View style={styles.state}>
                {loading ? (
                  <ActivityIndicator
                    color="#003129"
                    accessibilityLabel="Cargando usuarios"
                  />
                ) : (
                  <Users size={32} color="#64716d" />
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
            }
          />
        </>
      )}
    </SafeAreaView>
  );
}

function UserCard({ user }: { user: UsersInformationResponse }) {
  const photo = user.files?.profilephoto?.url;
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
            <Mail size={14} color="#64716d" />
            <Text style={styles.contactText}>{user.email}</Text>
          </View>
        ) : null}
        {user.phone ? (
          <View style={styles.contact}>
            <Phone size={14} color="#64716d" />
            <Text style={styles.contactText}>{user.phone}</Text>
          </View>
        ) : null}
        {user.country ? (
          <View style={styles.contact}>
            <MapPin size={14} color="#64716d" />
            <Text style={styles.contactText}>{user.country}</Text>
          </View>
        ) : null}
        {!user.email && !user.phone && !user.country ? (
          <Text style={styles.contactText}>Sin datos de contacto</Text>
        ) : null}
      </View>
      <Text style={styles.userMetricsLink}>Ver seguimiento ›</Text>
    </Pressable>
  );
}
