import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/types';
import { mockProjects } from '../data/mockData';
import { useSavedProjectsStore } from '../stores/savedStore';
import { CoopProject, ProjectStatus } from '../types';
import { theme } from '../theme';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProjectList'>;

const STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planificación',
  in_progress: 'En Curso',
  completed: 'Completado',
  on_hold: 'En Pausa',
};

const STATUS_COLORS: Record<ProjectStatus, string> = {
  planning: '#2E86C1',
  in_progress: '#E67E22',
  completed: '#1E8449',
  on_hold: '#AEB6BF',
};

const CATEGORY_ICONS: Record<CoopProject['category'], string> = {
  infrastructure: '🏗️',
  security: '🔒',
  amenities: '🌿',
  maintenance: '🔧',
  legal: '⚖️',
};

const PRIORITY_COLORS: Record<CoopProject['priority'], string> = {
  high: '#C0392B',
  medium: '#E67E22',
  low: '#1E8449',
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
}

function ProjectCard({
  project,
  onPress,
  onSave,
  isSaved,
}: {
  project: CoopProject;
  onPress: () => void;
  onSave: () => void;
  isSaved: boolean;
}) {
  const progress = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.categoryIcon}>{CATEGORY_ICONS[project.category]}</Text>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[project.status] + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[project.status] }]} />
            <Text style={[styles.statusText, { color: STATUS_COLORS[project.status] }]}>
              {STATUS_LABELS[project.status]}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={onSave} style={styles.saveBtn} activeOpacity={0.7}>
          <Text style={styles.saveBtnIcon}>{isSaved ? '📌' : '📍'}</Text>
          <Text style={[styles.saveBtnText, { color: isSaved ? theme.colors.primary : theme.colors.textMuted }]}>
            {isSaved ? 'Seguido' : 'Seguir'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.projectTitle}>{project.title}</Text>
      <Text style={styles.projectDesc} numberOfLines={2}>{project.description}</Text>

      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Presupuesto ejecutado</Text>
          <Text style={styles.progressPct}>{Math.round(progress)}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(progress, 100)}%` as any,
                backgroundColor: progress > 90 ? theme.colors.danger : theme.colors.primaryLight,
              },
            ]}
          />
        </View>
        <View style={styles.budgetRow}>
          <Text style={styles.budgetText}>Ejecutado: {formatCurrency(project.spent)}</Text>
          <Text style={styles.budgetText}>Total: {formatCurrency(project.budget)}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={[styles.priorityTag, { borderColor: PRIORITY_COLORS[project.priority] }]}>
          <Text style={[styles.priorityText, { color: PRIORITY_COLORS[project.priority] }]}>
            {project.priority === 'high' ? '↑ Alta' : project.priority === 'medium' ? '→ Media' : '↓ Baja'}
          </Text>
        </View>
        <Text style={styles.dateText}>📅 {project.startDate}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ProjectStatus | 'all'>('all');
  const addProject = useSavedProjectsStore((state) => state.addProject);
  const removeProject = useSavedProjectsStore((state) => state.removeProject);
  const isProjectSaved = useSavedProjectsStore((state) => state.isProjectSaved);

  const filtered = mockProjects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || p.status === filter;
    return matchesSearch && matchesFilter;
  });

  const filters: Array<{ key: ProjectStatus | 'all'; label: string }> = [
    { key: 'all', label: 'Todos' },
    { key: 'in_progress', label: 'En Curso' },
    { key: 'planning', label: 'Planificación' },
    { key: 'completed', label: 'Completados' },
    { key: 'on_hold', label: 'En Pausa' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar proyectos..."
          placeholderTextColor={theme.colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filterRow}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, filter === item.key && styles.filterChipActive]}
              onPress={() => setFilter(item.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filter === item.key && styles.filterChipTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: theme.spacing.md }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() => navigation.navigate('ProjectDetail', { projectId: item.id })}
            onSave={() => {
              if (isProjectSaved(item.id)) {
                removeProject(item.id);
              } else {
                addProject(item);
              }
            }}
            isSaved={isProjectSaved(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.listHeader}>
            {filtered.length} proyecto{filtered.length !== 1 ? 's' : ''}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No se encontraron proyectos</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  searchInput: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    color: '#fff',
    fontSize: theme.fontSize.md,
  },
  filterRow: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceAlt,
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: theme.fontWeight.semibold,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  listHeader: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.sm,
    fontWeight: theme.fontWeight.medium,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  categoryIcon: {
    fontSize: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceAlt,
  },
  saveBtnIcon: {
    fontSize: 14,
  },
  saveBtnText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  projectTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  projectDesc: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  progressContainer: {
    marginBottom: theme.spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
  },
  progressPct: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  budgetText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priorityTag: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  dateText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: theme.spacing.xxl,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textMuted,
  },
});
