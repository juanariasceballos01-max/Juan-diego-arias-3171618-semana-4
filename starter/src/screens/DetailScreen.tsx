import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/types';
import { mockProjects, mockMembers } from '../data/mockData';
import { useSavedProjectsStore } from '../stores/savedStore';
import { CoopProject, ProjectStatus } from '../types';
import { theme } from '../theme';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProjectDetail'>;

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

const CATEGORY_LABELS: Record<CoopProject['category'], string> = {
  infrastructure: 'Infraestructura',
  security: 'Seguridad',
  amenities: 'Comodidades',
  maintenance: 'Mantenimiento',
  legal: 'Legal',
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function DetailScreen({ route, navigation }: Props) {
  const { projectId } = route.params;
  const project = mockProjects.find((p) => p.id === projectId);

  const addProject = useSavedProjectsStore((state) => state.addProject);
  const removeProject = useSavedProjectsStore((state) => state.removeProject);
  const isProjectSaved = useSavedProjectsStore((state) => state.isProjectSaved);

  if (!project) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Proyecto no encontrado</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const saved = isProjectSaved(project.id);
  const responsible = mockMembers.find((m) => m.id === project.responsibleMemberId);
  const progress = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;
  const remaining = project.budget - project.spent;

  const handleToggleSave = () => {
    if (saved) {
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
    } else {
      addProject(project);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Header */}
      <View style={[styles.hero, { backgroundColor: STATUS_COLORS[project.status] }]}>
        <Text style={styles.heroIcon}>{CATEGORY_ICONS[project.category]}</Text>
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{CATEGORY_LABELS[project.category]}</Text>
          </View>
          <Text style={styles.heroTitle}>{project.title}</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>{STATUS_LABELS[project.status]}</Text>
            </View>
            <View
              style={[
                styles.priorityPill,
                {
                  backgroundColor:
                    project.priority === 'high'
                      ? '#C0392B'
                      : project.priority === 'medium'
                      ? '#E67E22'
                      : '#1E8449',
                },
              ]}
            >
              <Text style={styles.priorityPillText}>
                Prioridad {project.priority === 'high' ? 'Alta' : project.priority === 'medium' ? 'Media' : 'Baja'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, saved && styles.saveButtonActive]}
          onPress={handleToggleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonIcon}>{saved ? '📌' : '📍'}</Text>
          <Text style={[styles.saveButtonText, saved && styles.saveButtonTextActive]}>
            {saved ? 'Dejar de seguir proyecto' : 'Seguir este proyecto'}
          </Text>
        </TouchableOpacity>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Descripción</Text>
          <Text style={styles.descriptionText}>{project.description}</Text>
        </View>

        {/* Budget Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Avance Presupuestal</Text>
          <View style={styles.budgetCards}>
            <View style={[styles.budgetCard, { borderColor: theme.colors.primaryLight }]}>
              <Text style={styles.budgetCardLabel}>Presupuesto total</Text>
              <Text style={[styles.budgetCardValue, { color: theme.colors.primary }]}>
                {formatCurrency(project.budget)}
              </Text>
            </View>
            <View style={[styles.budgetCard, { borderColor: theme.colors.warning }]}>
              <Text style={styles.budgetCardLabel}>Ejecutado</Text>
              <Text style={[styles.budgetCardValue, { color: theme.colors.warning }]}>
                {formatCurrency(project.spent)}
              </Text>
            </View>
            <View
              style={[
                styles.budgetCard,
                { borderColor: remaining >= 0 ? theme.colors.success : theme.colors.danger },
              ]}
            >
              <Text style={styles.budgetCardLabel}>
                {remaining >= 0 ? 'Disponible' : 'Sobrecosto'}
              </Text>
              <Text
                style={[
                  styles.budgetCardValue,
                  { color: remaining >= 0 ? theme.colors.success : theme.colors.danger },
                ]}
              >
                {formatCurrency(Math.abs(remaining))}
              </Text>
            </View>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Ejecución presupuestal</Text>
              <Text
                style={[
                  styles.progressPct,
                  { color: progress > 90 ? theme.colors.danger : theme.colors.primary },
                ]}
              >
                {Math.round(progress)}%
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(progress, 100)}%` as any,
                    backgroundColor:
                      progress > 90 ? theme.colors.danger : theme.colors.primaryLight,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Project Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Información del Proyecto</Text>
          <View style={styles.infoCard}>
            <InfoRow label="Fecha de inicio" value={project.startDate} />
            {project.endDate && <InfoRow label="Fecha de cierre" value={project.endDate} />}
            <InfoRow label="Categoría" value={CATEGORY_LABELS[project.category]} />
            <InfoRow label="Estado" value={STATUS_LABELS[project.status]} />
            <InfoRow
              label="Prioridad"
              value={
                project.priority === 'high'
                  ? '🔴 Alta'
                  : project.priority === 'medium'
                  ? '🟡 Media'
                  : '🟢 Baja'
              }
            />
          </View>
        </View>

        {/* Responsible */}
        {responsible && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Responsable</Text>
            <View style={styles.memberCard}>
              <View style={styles.memberAvatar}>
                <Text style={styles.memberAvatarText}>{responsible.avatarInitials}</Text>
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{responsible.name}</Text>
                <Text style={styles.memberRole}>
                  {responsible.role === 'president'
                    ? '👑 Presidente'
                    : responsible.role === 'treasurer'
                    ? '💰 Tesorero/a'
                    : responsible.role === 'secretary'
                    ? '📝 Secretario/a'
                    : '👤 Miembro'}
                </Text>
                <Text style={styles.memberContact}>{responsible.email}</Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  backBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
  },
  backBtnText: {
    color: '#fff',
    fontWeight: theme.fontWeight.semibold,
  },
  hero: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  heroIcon: {
    fontSize: 40,
    marginTop: 4,
  },
  heroContent: {
    flex: 1,
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  heroBadgeText: {
    color: '#fff',
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  heroTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.extrabold,
    color: '#fff',
    marginBottom: theme.spacing.sm,
    lineHeight: 28,
  },
  statusRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  statusPill: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  statusPillText: {
    color: '#fff',
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  priorityPill: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  priorityPillText: {
    color: '#fff',
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  body: {
    padding: theme.spacing.md,
    marginTop: -theme.spacing.md,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  saveButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  saveButtonIcon: {
    fontSize: 20,
  },
  saveButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  saveButtonTextActive: {
    color: '#fff',
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  descriptionText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    lineHeight: 24,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  budgetCards: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  budgetCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  budgetCardLabel: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
    textAlign: 'center',
    marginBottom: 4,
  },
  budgetCardValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    textAlign: 'center',
  },
  progressSection: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  progressLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  progressPct: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
  },
  progressBar: {
    height: 10,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  infoCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  infoLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  infoValue: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
  },
  memberCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  memberAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {
    color: '#fff',
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  memberRole: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  memberContact: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
});
