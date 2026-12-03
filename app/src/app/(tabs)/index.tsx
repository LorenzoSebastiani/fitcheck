import { getFeed, getUser } from "@/mocks";
import { Text, View } from "react-native";

export default function Home () {
    return (
        <View style={{padding: 60}}>
            {
                getFeed().map(p => (
                    <Text key={p.id}>{getUser(p.autoreId).username} - {p.capi.length} capi</Text>
                ))
            }
        </View>
    )
}