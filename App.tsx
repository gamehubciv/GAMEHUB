import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { load, save } from "./storage";
import { evaluate, Round, horizons, targets } from "./engine";
const mint = "#55ebbf",
  muted = "#9ca6c2",
  purple = "#aa92ff",
  bg = "#090c16",
  panel = "#151a2b";
const tabs = [
    "Accueil",
    "Intelligence",
    "Statistiques",
    "Historique",
    "Paramètres",
  ],
  icons = ["home", "cpu", "bar-chart-2", "clock", "settings"] as const;
const line = { flexDirection: "row", alignItems: "center", gap: 10 } as const;
const card = {
  padding: 19,
  backgroundColor: panel,
  borderRadius: 21,
  borderColor: "#262d44",
  borderWidth: 1,
  gap: 15,
};
const label = (s: any, size = 14, color = "#f6f7ff", bold = false) => (
  <Text style={{ color, fontSize: size, fontWeight: bold ? "700" : "500" }}>
    {s}
  </Text>
);
const pct = (p: number) => `${(100 * p).toFixed(1)} %`;
export default function App() {
  const [tab, T] = useState(0),
    [rows, R] = useState<Round[]>(load),
    [h, H] = useState(3),
    [input, I] = useState(""),
    [msg, M] = useState(""),
    [confirm, C] = useState(false),
    [url, U] = useState(""),
    [auto, A] = useState(false);
  const results = useMemo(
    () => targets.map((t) => evaluate(rows, h, t)),
    [rows, h],
  );
  function add(x: number, id = String(Date.now())) {
    if (!Number.isFinite(x) || x < 1 || !id) {
      M("Coefficient ou identifiant invalide.");
      return;
    }
    if (rows.some((r) => r.id === id)) return;
    const next = [...rows, { x, id, time: Date.now() }];
    try {
      save(next);
      R(next);
      M("");
      I("");
    } catch {
      M("Échec de la sauvegarde.");
    }
  }
  const latest = React.useRef(add);
  latest.current = add;
  React.useEffect(() => {
    if (!auto) return;
    let active = true,
      timer: any;
    async function poll() {
      try {
        const res = await fetch(url, { credentials: "omit" });
        if (!res.ok) throw Error();
        const d = await res.json();
        const v = d.stopCoefficients ?? d.stop_coefficients;
        const id = d.roundConfig?.id;
        if (id == null) throw Error();
        if (active)
          latest.current(Number(Array.isArray(v) ? v[0] : v), String(id));
      } catch {
        if (active) {
          A(false);
          M(
            "Collecte interrompue : vérifiez la source et les manches manquantes.",
          );
        }
      }
      if (active) timer = setTimeout(poll, 10000);
    }
    poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [auto, url]);
  const last = rows.at(-1);
  const field = {
    backgroundColor: bg,
    color: "white",
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  };
  const button = (name: string, action: () => void) => (
    <Pressable
      onPress={action}
      style={{
        backgroundColor: "#7653ed",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
      }}
    >
      {label(name, 15, "white", true)}
    </Pressable>
  );
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: bg,
        paddingTop: StatusBar.currentHeight,
      }}
    >
      <StatusBar barStyle="light-content" />
      <View
        style={{ flex: 1, width: "100%", maxWidth: 780, alignSelf: "center" }}
      >
        <View style={{ ...line, padding: 20 }}>
          <View
            style={{
              backgroundColor: "#7955fa",
              padding: 10,
              borderRadius: 13,
            }}
          >
            <Feather name="send" color="white" size={22} />
          </View>
          <View style={{ flex: 1 }}>
            {label("Lucky Jet", 21, "white", true)}
            {label("PREDICTOR PRO", 10, purple, true)}
          </View>
          {label(auto ? "●  Collecte active" : "●  Mode manuel", 13, mint)}
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 18, paddingTop: 5, gap: 16 }}
        >
          {tab !== 0 && label(tabs[tab], 26, "white", true)}
          {msg && label(msg, 14, "#ff979c")}
          {tab === 0 && (
            <>
              <View
                style={{
                  ...card,
                  backgroundColor: "#201b42",
                  borderColor: "#40336b",
                }}
              >
                <View style={line}>
                  {label("DERNIER COEFFICIENT", 12, "#c3b8fc", true)}
                  <View style={{ flex: 1 }} />
                  {label(`${rows.length} manches`, 13, muted)}
                </View>
                <View style={line}>
                  {label(
                    last ? last.x.toFixed(2) + "×" : "— ×",
                    48,
                    "white",
                    true,
                  )}
                  <View style={{ flex: 1 }} />
                  {label(
                    last
                      ? new Date(last.time).toLocaleTimeString()
                      : "En attente",
                    13,
                    muted,
                  )}
                </View>
                {last && (
                  <ScrollView horizontal>
                    {rows
                      .slice(-20)
                      .reverse()
                      .map((r) => (
                        <View key={r.id} style={{ marginRight: 12 }}>
                          {label(r.x + "×", 14, r.x >= 2 ? mint : purple, true)}
                        </View>
                      ))}
                  </ScrollView>
                )}
                {!auto && (
                  <View style={line}>
                    <TextInput
                      style={{ ...field, flex: 1 }}
                      placeholder="Ex. 1,75"
                      placeholderTextColor={muted}
                      keyboardType="decimal-pad"
                      value={input}
                      onChangeText={I}
                    />
                    {button("+ Ajouter", () =>
                      add(Number(input.replace(",", "."))),
                    )}
                  </View>
                )}
              </View>
            </>
          )}
          {tab < 2 && (
            <View style={card}>
              <View style={line}>
                <Feather name="activity" color={mint} size={21} />
                {label(
                  tab ? "Évaluation des modèles" : "Probabilités estimées",
                  19,
                  "white",
                  true,
                )}
              </View>
              {label(
                `Seuil atteint au moins une fois sur ${h} manche${h > 1 ? "s" : ""}`,
                14,
                muted,
              )}
              <View
                style={{
                  ...line,
                  backgroundColor: bg,
                  padding: 5,
                  borderRadius: 13,
                }}
              >
                {horizons.map((i) => (
                  <Pressable
                    key={i}
                    onPress={() => H(i)}
                    style={{
                      flex: 1,
                      padding: 10,
                      borderRadius: 10,
                      alignItems: "center",
                      backgroundColor: h === i ? "#7452e8" : bg,
                    }}
                  >
                    {label(i, 15, "white", true)}
                  </Pressable>
                ))}
              </View>
              {tab === 1 &&
                label(
                  "Score de Brier · Adaptatif / Référence historique. Plus bas = mieux.",
                  14,
                  muted,
                )}
              {results.map((r, i) => (
                <View key={i} style={line}>
                  {label(targets[i] + "×", 16, "white", true)}
                  <View
                    style={{
                      flex: 1,
                      height: 7,
                      borderRadius: 6,
                      backgroundColor: "#2a3148",
                    }}
                  >
                    <View
                      style={{
                        height: 7,
                        borderRadius: 6,
                        width: `${r.ready && !tab ? r.p * 100 : 0}%`,
                        backgroundColor: mint,
                      }}
                    />
                  </View>
                  {label(
                    tab
                      ? `${r.error?.toFixed(3) ?? "—"} / ${r.base?.toFixed(3) ?? "—"}`
                      : r.ready
                        ? pct(r.p)
                        : "—",
                    15,
                    purple,
                    true,
                  )}
                </View>
              ))}
              {label(
                tab
                  ? `${results[0].n} évaluations par seuil · fenêtres chevauchantes`
                  : results[0].ready
                    ? "Modèle expérimental · aucun avantage démontré"
                    : `Apprentissage initial · ${rows.length} / ${30 + h} manches`,
                14,
                mint,
              )}
            </View>
          )}
          {tab === 0 &&
            label(
              "Les fréquences passées ne garantissent pas les résultats futurs. Saisissez les manches dans l’ordre, sans interruption.",
              14,
              muted,
            )}
          {tab === 1 &&
            label(
              "Le modèle ajuste son estimation de 4 % de l’erreur observée après chaque fenêtre complète. Les scores sont recalculés chronologiquement à partir des manches enregistrées.",
              15,
              muted,
            )}
          {tab === 2 && (
            <View style={card}>
              {label(`${rows.length} manches enregistrées`, 18)}
              {targets.map((t) => (
                <View key={t} style={line}>
                  {label(`≥ ${t}×`)}
                  <View style={{ flex: 1 }} />
                  {label(
                    rows.length
                      ? pct(rows.filter((r) => r.x >= t).length / rows.length)
                      : "—",
                    16,
                    mint,
                  )}
                </View>
              ))}
            </View>
          )}
          {tab === 3 && (
            <View style={card}>
              {!last && label("Aucune manche enregistrée.")}
              {rows
                .slice(-200)
                .reverse()
                .map((r) => (
                  <View key={r.id} style={line}>
                    {label(new Date(r.time).toLocaleString(), 13, muted)}
                    <View style={{ flex: 1 }} />
                    {label(r.x + "×", 16, mint, true)}
                  </View>
                ))}
              {label("200 dernières manches maximum", 12, muted)}
            </View>
          )}
          {tab === 4 && (
            <>
              <View style={card}>
                {label("Collecte au premier plan", 18, "white", true)}
                {label(
                  "Source HTTPS autorisée, sans identifiants. Lecture toutes les 10 s. Des manches peuvent être manquées.",
                  14,
                  muted,
                )}
                <TextInput
                  editable={!auto}
                  style={field}
                  value={url}
                  onChangeText={U}
                  autoCapitalize="none"
                  placeholder="https://…"
                  placeholderTextColor={muted}
                />
                {button(auto ? "Arrêter" : "Démarrer", () => {
                  if (!auto && !/^https:\/\/[^@\s]+$/.test(url))
                    return M("Adresse HTTPS requise");
                  M("");
                  A(!auto);
                })}
              </View>
              {!auto &&
                button(
                  confirm
                    ? "Confirmer la suppression des données"
                    : "Effacer les données locales",
                  () => {
                    if (confirm) {
                      save([]);
                      R([]);
                    }
                    C(!confirm);
                  },
                )}
              {confirm && button("Annuler", () => C(false))}
            </>
          )}
        </ScrollView>
        <View
          style={{
            ...line,
            gap: 0,
            paddingVertical: 15,
            backgroundColor: "#111524",
          }}
        >
          {tabs.map((name, i) => (
            <Pressable
              key={name}
              onPress={() => {
                T(i);
                C(false);
              }}
              style={{ flex: 1, alignItems: "center", gap: 6 }}
            >
              <Feather
                name={icons[i]}
                size={21}
                color={tab === i ? purple : muted}
              />
              {label(name, 10, tab === i ? purple : muted)}
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
