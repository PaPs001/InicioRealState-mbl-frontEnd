import { SafeAreaView } from "react-native-safe-area-context";
import { View, Pressable, Text, Image, ScrollView } from "react-native";
import { logos } from "@/assets";
export default function LeadsUserScreen () {
  return (
    <SafeAreaView>
      <ScrollView>
        <logos.irsPrincipal />
        <View>
          <View>
            <Text>Asesores Activos</Text>
            <Text>Mira lo que tus asesores han logrado</Text>
          </View>
        </View>
        <View>
          
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
