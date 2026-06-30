import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, FlatList, TextInput, TouchableOpacity, Text,
  StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { chatApi } from '../../api/chatApi';
import { getErrorMessage } from '../../utils/errorMessage';
import { COLORS } from '../../constants/colors';

const fmt = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function ChatScreen({ route, navigation }) {
  const { conversationId, title } = route.params;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => { navigation.setOptions({ title }); }, [title]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await chatApi.getMessages(conversationId, { limit: 50 });
      setMessages(res.data.data.items);
      chatApi.markRead(conversationId).catch(() => {});
    } catch {}
  }, [conversationId]);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // poll every 5s
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async () => {
    const content = text.trim();
    if (!content) return;
    setSending(true);
    setText('');
    try {
      await chatApi.sendMessage(conversationId, content);
      fetchMessages();
    } catch (err) { Alert.alert('Error', getErrorMessage(err, 'Failed to send message')); }
    finally { setSending(false); }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.isFromMe ? styles.mine : styles.theirs]}>
            <Text style={[styles.msgText, item.isFromMe && styles.mineText]}>{item.content}</Text>
            <Text style={[styles.msgTime, item.isFromMe && styles.mineTime]}>{fmt(item.createdAt)}</Text>
          </View>
        )}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type a message..."
          placeholderTextColor={COLORS.textSecondary}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!text.trim() || sending) && styles.sendDisabled]}
          onPress={sendMessage}
          disabled={!text.trim() || sending}
        >
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: 16, paddingBottom: 8 },
  bubble: { maxWidth: '78%', marginBottom: 8, padding: 12, borderRadius: 16 },
  mine: { backgroundColor: COLORS.primary, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  theirs: { backgroundColor: COLORS.surface, alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  mineText: { color: COLORS.surface },
  msgTime: { fontSize: 10, color: COLORS.textSecondary, marginTop: 4, textAlign: 'right' },
  mineTime: { color: 'rgba(255,255,255,0.7)' },
  inputBar: { flexDirection: 'row', padding: 10, backgroundColor: COLORS.surface, borderTopWidth: 1, borderColor: COLORS.border, gap: 8, alignItems: 'flex-end' },
  input: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, color: COLORS.text, maxHeight: 100 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.4 },
  sendIcon: { color: COLORS.surface, fontSize: 20, fontWeight: '700' },
});
