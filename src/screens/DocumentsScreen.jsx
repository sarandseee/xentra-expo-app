import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Badge, EmptyState, Field, Page, Txt } from '../components/ui';
import { documents } from '../data/demo';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';
import { DocumentPreview, DocumentRow } from './ProfileScreen';
const sorts = ['Newest', 'Name A–Z', 'Size'];
export function DocumentsScreen() {
  const { setRoute } = useApp();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('Newest');
  const [category, setCategory] = useState('All');
  const [document, setDocument] = useState(null);
  const filtered = useMemo(
    () =>
      documents
        .filter(
          (doc) =>
            (category === 'All' || doc.category === category) &&
            `${doc.name} ${doc.category}`.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .sort((a, b) =>
          sort === 'Name A–Z'
            ? a.name.localeCompare(b.name)
            : sort === 'Size'
              ? b.sizeKB - a.sizeKB
              : b.updatedAt.localeCompare(a.updatedAt),
        ),
    [query, sort, category],
  );
  return (
    <>
      <Page
        title="My documents"
        subtitle={`${filtered.length} files`}
        onBack={() => setRoute(null)}
      >
        <Field
          icon="search"
          placeholder="Search documents..."
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {['All', ...new Set(documents.map((doc) => doc.category))].map((item) => (
            <Pressable
              key={item}
              accessibilityRole="radio"
              accessibilityState={{ selected: category === item }}
              onPress={() => setCategory(item)}
            >
              <Badge
                color={category === item ? colors.white : colors.secondary}
                background={category === item ? colors.blue : colors.input}
              >
                {item}
              </Badge>
            </Pressable>
          ))}
        </View>
        <View style={layout.between}>
          <Txt weight="semibold">Sort by</Txt>
          <View style={[layout.row, { gap: 10 }]}>
            {sorts.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ selected: sort === item }}
                onPress={() => setSort(item)}
              >
                <Txt
                  size={12}
                  weight={sort === item ? 'bold' : 'regular'}
                  tone={sort === item ? colors.blue : colors.secondary}
                >
                  {item}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>
        {filtered.map((doc) => (
          <DocumentRow key={doc.id} document={doc} onPress={() => setDocument(doc)} />
        ))}
        {filtered.length === 0 && (
          <EmptyState title="No documents found" description="Try another search or category." />
        )}
      </Page>
      {document && <DocumentPreview document={document} onClose={() => setDocument(null)} />}
    </>
  );
}
