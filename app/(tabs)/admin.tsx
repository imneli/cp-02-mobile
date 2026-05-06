import * as Haptics from 'expo-haptics';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Button } from '@/components/Button';
import { Theme } from '@/constants/theme';
import { User, UserRole, useAuth } from '@/context/auth';

function DeleteAction() {
  return (
    <View style={styles.deleteAction}>
      <Text style={styles.deleteText}>DELETAR</Text>
    </View>
  );
}

function UserRow({ user, onDelete }: { user: User; onDelete: (id: string) => void }) {
  function handleDelete() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onDelete(user.id);
  }

  return (
    <ReanimatedSwipeable
      renderRightActions={() => <DeleteAction />}
      onSwipeableOpen={() => handleDelete()}
      rightThreshold={80}
    >
      <View style={styles.row}>
        <View style={[styles.leftBorder, user.role === 'admin' && styles.leftBorderAdmin]} />
        <View style={styles.content}>
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.role}>{user.role.toUpperCase()}</Text>
        </View>
      </View>
    </ReanimatedSwipeable>
  );
}

export default function AdminScreen() {
  const { users, addUser, removeUser, currentUser, isAdmin } = useAuth();

  const [modalVisible, setModalVisible] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('user');

  if (!isAdmin) return <Redirect href="/" />;

  function handleAdd() {
    if (!newUsername.trim() || !newPassword.trim()) {
      Alert.alert('ERRO', 'Preencha usuário e senha');
      return;
    }
    const ok = addUser(newUsername.trim(), newPassword, newRole);
    if (!ok) {
      Alert.alert('ERRO', 'Usuário já existe');
      return;
    }
    setNewUsername('');
    setNewPassword('');
    setNewRole('user');
    setModalVisible(false);
  }

  function handleDelete(id: string) {
    if (id === currentUser?.id) {
      Alert.alert('ERRO', 'Não pode deletar o próprio usuário');
      return;
    }
    removeUser(id);
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        keyExtractor={(u) => u.id}
        renderItem={({ item }) => <UserRow user={item} onDelete={handleDelete} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>SEM USUÁRIOS.</Text>
          </View>
        }
      />

      <Pressable style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>NOVO USUÁRIO</Text>
            <TextInput
              style={styles.input}
              placeholder="usuário"
              placeholderTextColor={Theme.textMuted}
              autoCapitalize="none"
              value={newUsername}
              onChangeText={setNewUsername}
            />
            <TextInput
              style={styles.input}
              placeholder="senha"
              placeholderTextColor={Theme.textMuted}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <View style={styles.roleToggle}>
              {(['user', 'admin'] as UserRole[]).map((r) => (
                <Pressable
                  key={r}
                  style={[styles.roleBtn, newRole === r && styles.roleBtnActive]}
                  onPress={() => setNewRole(r)}
                >
                  <Text style={[styles.roleBtnText, newRole === r && styles.roleBtnTextActive]}>
                    {r.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Button label="Criar" onPress={handleAdd} />
            <Pressable onPress={() => setModalVisible(false)} style={styles.cancel}>
              <Text style={styles.cancelText}>cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.background,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.background,
    paddingVertical: 14,
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.border,
  },
  leftBorder: {
    width: 3,
    alignSelf: 'stretch',
    backgroundColor: Theme.textMuted,
    marginRight: 14,
  },
  leftBorderAdmin: {
    backgroundColor: Theme.accent,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  username: {
    fontFamily: Theme.fontBodyBold,
    fontSize: 15,
    color: Theme.text,
  },
  role: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: Theme.textMuted,
  },
  deleteAction: {
    backgroundColor: Theme.danger,
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
  },
  deleteText: {
    fontFamily: Theme.fontDisplay,
    fontSize: 16,
    color: Theme.text,
    letterSpacing: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontFamily: Theme.fontDisplay,
    fontSize: 32,
    color: Theme.textMuted,
    letterSpacing: 2,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    backgroundColor: Theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    fontFamily: Theme.fontDisplay,
    fontSize: 32,
    color: Theme.background,
    lineHeight: 36,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Theme.surface,
    borderTopWidth: 2,
    borderTopColor: Theme.accent,
    padding: 24,
    gap: 12,
  },
  modalTitle: {
    fontFamily: Theme.fontDisplay,
    fontSize: 28,
    color: Theme.accent,
    letterSpacing: 2,
  },
  input: {
    fontFamily: Theme.fontBody,
    fontSize: 15,
    color: Theme.text,
    backgroundColor: Theme.background,
    borderWidth: 1,
    borderColor: Theme.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  roleToggle: {
    flexDirection: 'row',
    gap: 8,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Theme.border,
  },
  roleBtnActive: {
    borderColor: Theme.accent,
    backgroundColor: Theme.accent,
  },
  roleBtnText: {
    fontFamily: Theme.fontBodyBold,
    fontSize: 13,
    color: Theme.textMuted,
    letterSpacing: 1,
  },
  roleBtnTextActive: {
    color: Theme.background,
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  cancelText: {
    fontFamily: Theme.fontBody,
    fontSize: 13,
    color: Theme.textMuted,
  },
});
