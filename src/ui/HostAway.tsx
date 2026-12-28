// Shown to guests in place of the host's button. If the host's phone goes quiet, anyone can take over.

import { useState } from 'react';
import { Alert } from 'react-native';
import type { GameBackend } from '../backend/types.ts';
import type { RoomState } from '../game/types.ts';
import { t } from '../i18n/index.ts';
import { Button } from './Button.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** `waiting` is what guests read while the host is here. */
export function HostAway({ game, s, waiting }: { game: GameBackend; s: RoomState; waiting: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  const host = s.players.find((p) => p.id === s.hostId);
  if (!host?.away) return waiting;
  const take = async () => {
    setBusy(true);
    try {
      await game.takeHost();
    } catch (e: any) {
      Alert.alert(t('Could not take over'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Txt c={C.dim} center>
        {t('{name} is away', { name: host.name })}
      </Txt>
      <Button title={t('Take over as host')} onPress={take} busy={busy} />
    </>
  );
}
