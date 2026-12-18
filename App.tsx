import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StatusBar,
  Image,
  ImageBackground,
  Animated,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { load, save, append } from "./storage";
import { evaluate, Round, horizons, targets } from "./engine";
import { collect } from "./collector";
const mint = "#80f5d1",
  bg = "#111628",
  panel = "#30374b",
  gray = "#bac1d4",
  gold = "#ffcf93";
const row = { flexDirection: "row", alignItems: "center", gap: 8 } as const;
const card = { backgroundColor: panel, borderRadius: 22, padding: 18, gap: 19 };
const tabs = ["Accueil", "Analyse", "Historique", "Réglages"],
  icons = ["home", "trending-up", "rotate-ccw", "settings"] as const;
const txt = (s: string, size = 15, color = "white", bold = false) => (
  <Text style={{ color, fontSize: size, fontWeight: bold ? "700" : "400" }}>
    {s}
  </Text>
);
const fmt = (x: number) => x.toFixed(2).replace(".", ",") + "×";
function Meter({ value }: { value: number }) {
  const width = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(width, {
      toValue: value,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [value]);
  return (
    <View
      style={{
        flex: 1,
        height: 8,
        borderRadius: 6,
        backgroundColor: "#495066",
      }}
    >
      <Animated.View
        style={{
          height: 8,
          borderRadius: 6,
          backgroundColor: mint,
          width: width.interpolate({
            inputRange: [0, 1],
            outputRange: ["0%", "100%"],
          }),
        }}
      />
    </View>
  );
}
export default function App() {
  const [tab, T] = useState(0),
    [rows, R] = useState<Round[]>(load),
    [h, H] = useState(3),
    [input, I] = useState(""),
    [msg, M] = useState(""),
    [confirm, C] = useState(false),
    [auto, A] = useState(false);
  const results = useMemo(
    () => targets.map((t) => evaluate(rows, h, t)),
    [rows, h],
  );
  const last = rows.at(-1);
  const current = useRef(rows);
  function add(x: number, id = "manual-" + Date.now()) {
    if (!Number.isFinite(x) || x < 1) return M("Coefficient invalide");
    if (current.current.some((r) => r.id === id)) return;
    const next = [...current.current, { x, id, time: Date.now() }];
    try {
      append(next);
      current.current = next;
      R(next);
      I("");
      if (!auto) M("Manche ajoutée");
    } catch {
      A(false);
      M("Échec de la sauvegarde");
    }
  }
  useEffect(() => {
    if (auto) return collect(add, M, () => A(false));
  }, [auto]);
  function go(i: number) {
    T(i);
    C(false);
  }
  const button = (name: string, action: () => void) => (
    <Pressable
      onPress={action}
      style={({ pressed }) => ({
        ...row,
        justifyContent: "center",
        padding: 16,
        backgroundColor: mint,
        borderRadius: 32,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {txt(name, 16, bg, true)}
    </Pressable>
  );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
        <StatusBar barStyle="light-content" />
        <View
          style={{ flex: 1, maxWidth: 570, width: "100%", alignSelf: "center" }}
        >
          <View style={{ ...row, padding: 16 }}>
            <Image
              source={require("./logo.png")}
              style={{ width: 40, height: 31 }}
            />
            <View style={{ flex: 1 }}>
              {txt("Lucky Jet", 24, "white", true)}
            </View>
            <Pressable
              accessibilityLabel="Réglages"
              hitSlop={10}
              onPress={() => go(3)}
            >
              <Feather name="settings" size={23} color={gray} />
            </Pressable>
          </View>
          <ScrollView
            key={tab}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 16,
              gap: 16,
              paddingBottom: 24,
            }}
          >
            {tab !== 0 && txt(tabs[tab], 26, "white", true)}
            {tab === 0 && (
              <>
                <ImageBackground
                  source={require("./hero.png")}
                  style={{
                    aspectRatio: 634 / 346,
                    width: "100%",
                    borderRadius: 17,
                    overflow: "hidden",
                    padding: "5%",
                  }}
                >
                  {txt("Dernier coefficient", 16, "#d2e3e6")}
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{
                      width: "46%",
                      fontSize: 50,
                      color: "white",
                      fontWeight: "700",
                    }}
                  >
                    {last ? fmt(last.x) : "—"}
                  </Text>
                  {last &&
                    txt(new Date(last.time).toLocaleTimeString(), 13, mint)}
                </ImageBackground>
                {last ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {rows
                      .slice(-24)
                      .reverse()
                      .map((r, i) => (
                        <View
                          key={r.id}
                          style={{
                            backgroundColor: !i
                              ? mint
                              : r.x >= 3
                                ? "#35765f"
                                : r.x >= 1.5
                                  ? "#946a33"
                                  : panel,
                            padding: 9,
                            borderRadius: 10,
                            marginRight: 8,
                          }}
                        >
                          {txt(fmt(r.x), 16, i ? "white" : bg, true)}
                        </View>
                      ))}
                  </ScrollView>
                ) : (
                  txt("Aucune manche enregistrée", 14, gray)
                )}
                <Pressable
                  onPress={() => {
                    M(auto ? "Collecte arrêtée" : "Connexion…");
                    A(!auto);
                  }}
                  style={({ pressed }) => ({
                    ...row,
                    justifyContent: "center",
                    backgroundColor: auto ? gold : mint,
                    borderRadius: 32,
                    padding: 16,
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Feather
                    name={auto ? "square" : "play"}
                    color={bg}
                    size={20}
                  />
                  {txt(
                    auto ? "Arrêter la collecte" : "Démarrer la collecte",
                    19,
                    bg,
                    true,
                  )}
                </Pressable>
              </>
            )}
            {!!msg && txt(msg, 14, msg === "Connecté" ? mint : gold)}
            {tab < 2 && (
              <>
                {tab === 0 && (
                  <View style={row}>
                    {txt("Estimations", 23, "white", true)}
                    {txt(
                      results[0].ready
                        ? "Expérimental"
                        : `${rows.length} / ${30 + h} manches`,
                      13,
                      gray,
                    )}
                  </View>
                )}
                <View
                  style={{
                    ...row,
                    gap: 0,
                    padding: 4,
                    borderRadius: 30,
                    backgroundColor: panel,
                  }}
                >
                  {horizons.map((i) => (
                    <Pressable
                      key={i}
                      onPress={() => H(i)}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        paddingVertical: 11,
                        borderRadius: 28,
                        backgroundColor: h === i ? "#575f75" : panel,
                      }}
                    >
                      {txt(
                        i + (i === 1 ? " tour" : " tours"),
                        15,
                        "white",
                        i === h,
                      )}
                    </Pressable>
                  ))}
                </View>
                <View style={card}>
                  {txt(
                    tab
                      ? "Brier · adaptatif / historique"
                      : "Seuil atteint au moins une fois",
                    16,
                  )}
                  {results.map((r, i) => (
                    <View key={i} style={row}>
                      {txt(fmt(targets[i]), 16)}
                      {tab ? (
                        <View style={{ flex: 1 }} />
                      ) : (
                        <Meter value={r.ready ? r.p : 0} />
                      )}
                      {txt(
                        tab
                          ? `${r.error?.toFixed(3) ?? "—"} / ${r.base?.toFixed(3) ?? "—"}`
                          : r.ready
                            ? `${Math.round(r.p * 100)} %`
                            : "—",
                        15,
                      )}
                    </View>
                  ))}
                </View>
                {txt(
                  tab
                    ? `${results[0].n} évaluations par seuil. Plus le score est bas, meilleure est l’estimation. Le modèle corrige 4 % de son erreur après chaque fenêtre complète.`
                    : "Les estimations portent sur les manches enregistrées. Des manches peuvent manquer. Aucun gain garanti.",
                  14,
                  gray,
                )}
              </>
            )}
            {tab === 1 && (
              <View style={card}>
                {txt("Fréquences sur une manche", 18)}
                {targets.map((t) => {
                  const p =
                    rows.filter((r) => r.x >= t).length / (rows.length || 1);
                  return (
                    <View key={t} style={row}>
                      {txt(fmt(t))}
                      <Meter value={p} />
                      {txt(last ? Math.round(p * 100) + " %" : "—")}
                    </View>
                  );
                })}
              </View>
            )}
            {tab === 2 && (
              <View style={card}>
                {txt(
                  `${rows.length} manches · 200 dernières affichées`,
                  14,
                  gray,
                )}
                {rows
                  .slice(-200)
                  .reverse()
                  .map((r) => (
                    <View key={r.id} style={row}>
                      <View style={{ flex: 1 }}>
                        {txt(new Date(r.time).toLocaleString(), 14, gray)}
                      </View>
                      {txt(fmt(r.x), 17, mint, true)}
                    </View>
                  ))}
              </View>
            )}
            {tab === 3 && (
              <>
                <View style={card}>
                  {txt("Collecte automatique", 19, "white", true)}
                  {txt(
                    "Source Lucky Jet préconfigurée · toutes les 4 secondes au premier plan. Laissez l’application ouverte.",
                    15,
                    gray,
                  )}
                  {button("Retour à l’accueil", () => go(0))}
                </View>
                {!auto && (
                  <View style={card}>
                    {txt("Saisie manuelle", 18)}
                    <TextInput
                      style={{
                        backgroundColor: bg,
                        color: "white",
                        padding: 14,
                        borderRadius: 12,
                      }}
                      keyboardType="decimal-pad"
                      placeholder="Ex. 1,75"
                      placeholderTextColor={gray}
                      value={input}
                      onChangeText={I}
                    />
                    {button("Ajouter une manche", () =>
                      add(Number(input.replace(",", "."))),
                    )}
                    <Pressable
                      onPress={() => {
                        if (confirm) {
                          save([]);
                          current.current = [];
                          R([]);
                          M("");
                        }
                        C(!confirm);
                      }}
                    >
                      {txt(
                        confirm
                          ? "Confirmer la suppression définitive"
                          : "Effacer les données locales",
                        15,
                        gold,
                      )}
                    </Pressable>
                    {confirm && button("Annuler", () => C(false))}
                  </View>
                )}
              </>
            )}
          </ScrollView>
          <View
            style={{
              ...row,
              gap: 0,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderColor: panel,
            }}
          >
            {tabs.map((s, i) => (
              <Pressable
                key={s}
                onPress={() => go(i)}
                style={{ flex: 1, alignItems: "center", gap: 5 }}
              >
                <Feather
                  name={icons[i]}
                  color={i === tab ? mint : gray}
                  size={22}
                />
                {txt(s, 12, i === tab ? mint : gray)}
              </Pressable>
            ))}
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
