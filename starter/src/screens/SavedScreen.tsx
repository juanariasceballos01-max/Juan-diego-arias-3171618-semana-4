import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSavedProjectsStore } from '../stores/savedStore';
import { CoopProject, ProjectStatus } from '../types';
import { theme } from '../theme';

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

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
}

function SavedProjectCard({
  project,
  onRemove,
}: {
  project: CoopProject;
  onRemove: () => void;
}) {
  const progress = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;

  return (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <View style={styles.cardLeft}>
          <Text style={styles.categoryIcon}>{CATEGORY_ICONS[project.category]}</Text>
          <View>
            <Text style={styles.projectTitle} numberOfLines={1}>
              {project.title}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[project.status] + '20' }]}>
              <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[project.status] }]} />
              <Text style={[styles.statusText, { color: STATUS_COLORS[project.status] }]}>
                {STATUS_LABELS[project.status]}
              </Text>
            </View>
          </View>
        </View>
        <TouchableOpacity onPress={onRemove} style={styles.removeBtn} activeOpacity={0.7}>
          <Text style={styles.removeBtnIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.projectDesc} numberOfLines={2}>
        {project.description}
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Presupuesto</Text>
          <Text style={styles.statValue}>{formatCurrency(project.budget)}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Ejecutado</Text>
          <Text style={[styles.statValue, { color: theme.colors.warning }]}>
            {Math.round(progress)}%
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Inicio</Text>
          <Text style={styles.statValue}>{project.startDate}</Text>
        </View>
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
    </View>
  );
}

function SummaryCard({ projects }: { projects: CoopProject[] }) {
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const inProgress = projects.filter((p) => p.status === 'in_progress').length;
  const highPriority = projects.filter((p) => p.priority === 'high').length;

  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>📊 Resumen de proyectos seguidos</Text>
      <View style={styles.summaryGrid}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{projects.length}</Text>
          <Text style={styles.summaryLabel}>Proyectos</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: theme.colors.warning }]}>{inProgress}</Text>
          <Text style={styles.summaryLabel}>En curso</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: theme.colors.danger }]}>{highPriority}</Text>
          <Text style={styles.summaryLabel}>Alta prioridad</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: theme.colors.primary, fontSize: 13 }]}>
            {formatCurrency(totalBudget)}
          </Text>
          <Text style={styles.summaryLabel}>Presupuesto total</Text>
        </View>
      </View>
    </View>
  );
}

export default function SavedScreen() {
  const savedProjects = useSavedProjectsStore((state) => state.savedProjects);
  const removeProject = useSavedProjectsStore((state) => state.removeProject);
  const clearAll = useSavedProjectsStore((state) => state.clearAll);

  const handleRemove = (project: CoopProject) => {
    Alert.alert(
      'Dejar de seguir',
      `¿Dejar de seguir "${project.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Dejar de seguir',
          style: 'destructive',
          onPress: () => removeProject(project.id),
        },
      ],
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Limpiar lista',
      '¿Dejar de seguir todos los proyectos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpiar todo', style: 'destructive', onPress: clearAll },
      ],
    );
  };

  if (savedProjects.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIllustration}>📋</Text>
        <Text style={styles.emptyTitle}>Sin proyectos seguidos</Text>
        <Text style={styles.emptySubtitle}>
          Ve a la pestaña Proyectos y toca{'\n'}
          <Text style={{ fontWeight: '700' }}>"Seguir"</Text> en los proyectos que te interesen
        </Text>
        <View style={styles.emptyHint}>
          <Text style={styles.emptyHintText}>
            📍 Toca el botón <Text style={{ fontWeight: '700' }}>Seguir</Text> en cualquier proyecto
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={savedProjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SavedProjectCard project={item} onRemove={() => handleRemove(item)} />
        )}
        ListHeaderComponent={
          <View>
            <SummaryCard projects={savedProjects} />
            <View style={styles.listHeader}>
              <Text style={styles.listHeaderText}>
                {savedProjects.length} proyecto{savedProjects.length !== 1 ? 's' : ''} seguido{savedProjects.length !== 1 ? 's' : ''}
              </Text>
              <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>Limpiar todo</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  summaryCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  summaryTitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    color: '#fff',
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.extrabold,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: theme.fontWeight.medium,
    textAlign: 'center',
    marginTop: 2,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  listHeaderText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
  },
  clearBtn: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.danger + '15',
    borderWidth: 1,
    borderColor: theme.colors.danger + '40',
  },
  clearBtnText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.danger,
    fontWeight: theme.fontWeight.semibold,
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
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  categoryIcon: {
    fontSize: 28,
  },
  projectTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.radius.full,
    gap: 4,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: theme.fontWeight.semibold,
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.danger + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnIcon: {
    color: theme.colors.danger,
    fontSize: 12,
    fontWeight: theme.fontWeight.bold,
  },
  projectDesc: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 2,
  },
  statLabel: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
    marginBottom: 2,
  },
  statValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.background,
  },
  emptyIllustration: {
    fontSize: 72,
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: theme.spacing.lg,
  },
  emptyHint: {
    backgroundColor: theme.colors.primary + '15',
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.primary + '30',
  },
  emptyHintText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    textAlign: 'center',
  },
});
