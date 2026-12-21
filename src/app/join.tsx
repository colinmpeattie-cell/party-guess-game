import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { joinOnline } from '../backend/online.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

/** Pull a 4-letter room code out of a scanned QR (a join link or the bare code). */
function codeFrom(text: string): string | null {
  const m = text.match(/[?&]code=([A-Za-z]{4})/) ?? text.match(/^\s*([A-Za-z]{4})\s*$/);
  return m ? m[1].toUpperCase() : null;
}

export default function Join() {
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState((params.code ?? '').toUpperCase().slice(0, 4));
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [perm, requestPerm] = useCameraPermissions();
  const scanned = useRef(false);

  const join = async (c = code) => {
    const profile = await loadProfile();
    if (!profile) return router.replace({ pathname: '/profile', params: { next: `/join?code=${c}` } });
    setBusy(true);
    try {
      const game = await joinOnline(c, profile.name, profile.avatar);
      setGame(game);
      router.replace('/room');
    } catch (e: any) {
      scanned.current = false;
      Alert.alert(t('Could not join'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  // Opened from a QR link: join straight away.
  useEffect(() => {
    if (!params.code || params.code.length !== 4) return;
    const t = setTimeout(() => join(params.code!.toUpperCase()), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startScan = async () => {
    if (!perm?.granted) {
      const r = await requestPerm();
      if (!r.granted) return;
    }
    scanned.current = false;
    setScanning(true);
  };

  if (scanning) {
    return (
      <Screen style={{ gap: 16 }}>
        <Text style={{ color: C.text, fontSize: 24, fontFamily: F.display }}>{t('Scan the host’s QR code')}</Text>
        <View style={{ flex: 1, borderRadius: 20, overflow: 'hidden' }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const c = codeFrom(data);
              if (!c || scanned.current) return;
              scanned.current = true;
              setScanning(false);
              setCode(c);
              join(c);
            }}
          />
        </View>
        <Button title={t('Type the code instead')} kind="ghost" onPress={() => setScanning(false)} />
      </Screen>
    );
  }

  return (
    <Screen style={{ gap: 18 }}>
      <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display }}>{t('Join a game')}</Text>
      <TextInput
        value={code}
        onChangeText={(t) => setCode(t.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4))}
        placeholder="CODE"
        placeholderTextColor={C.grey}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={4}
        style={{
          backgroundColor: C.card,
          color: C.text,
          fontSize: 48,
          fontFamily: F.display,
          letterSpacing: 16,
          textAlign: 'center',
          padding: 18,
          borderRadius: 18,
        }}
      />
      <Button title={t('Join')} onPress={() => join()} disabled={code.length !== 4} busy={busy} />
      <Button title={t('Scan QR code')} kind="secondary" onPress={startScan} />
      <View style={{ flex: 1 }} />
      <Button title={t('Back')} kind="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
