import ExpandLess from '@mui/icons-material/ExpandLess'
import ExpandMore from '@mui/icons-material/ExpandMore'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation } from 'react-router-dom'
import { catalog, getQuizPath } from '@shared/config/catalog'
import type { CatalogStack, CatalogTopic } from '@shared/config/catalog'
import type { PackLevel } from '@shared/config/packs'

function topicKey(stack: string, topic: string) {
  return `${stack}/${topic}`
}

function openFromPath(pathname: string): Record<string, boolean> {
  const [, quiz, stack, topic] = pathname.split('/')
  if (quiz !== 'quiz' || !stack) {
    return {}
  }

  if (!topic) {
    return { [stack]: true }
  }

  return {
    [stack]: true,
    [topicKey(stack, topic)]: true,
  }
}

type PackNavTreeProps = {
  dense?: boolean
  onNavigate?: () => void
}

export function PackNavTree({ dense = true, onNavigate }: PackNavTreeProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const stacks = catalog.filter((stack) => stack.topics.length > 0)

  const [open, setOpen] = useState<Record<string, boolean>>(() => openFromPath(pathname))
  const [trackedPath, setTrackedPath] = useState(pathname)

  if (trackedPath !== pathname) {
    setTrackedPath(pathname)
    setOpen((current) => ({ ...current, ...openFromPath(pathname) }))
  }

  const toggle = (key: string) => {
    setOpen((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <List component="nav" dense={dense} aria-label={t('catalog.nav')}>
      {stacks.map((stack) => (
        <StackBranch
          key={stack.slug}
          stack={stack}
          dense={dense}
          expanded={Boolean(open[stack.slug])}
          open={open}
          onToggle={toggle}
          onNavigate={onNavigate}
        />
      ))}
    </List>
  )
}

function StackBranch({
  stack,
  dense,
  expanded,
  open,
  onToggle,
  onNavigate,
}: {
  stack: CatalogStack
  dense: boolean
  expanded: boolean
  open: Record<string, boolean>
  onToggle: (key: string) => void
  onNavigate?: () => void
}) {
  const { t } = useTranslation()

  const label = t(stack.labelKey)

  return (
    <>
      <BranchRow
        to={getQuizPath(stack.slug)}
        label={label}
        depth={2}
        expanded={expanded}
        toggleLabel={t(expanded ? 'catalog.collapse' : 'catalog.expand', { name: label })}
        onToggle={() => onToggle(stack.slug)}
        onNavigate={onNavigate}
      />
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <List component="div" disablePadding dense={dense}>
          {stack.topics.map((topic) => (
            <TopicBranch
              key={topic.slug}
              stack={stack}
              topic={topic}
              dense={dense}
              expanded={Boolean(open[topicKey(stack.slug, topic.slug)])}
              onToggle={onToggle}
              onNavigate={onNavigate}
            />
          ))}
        </List>
      </Collapse>
    </>
  )
}

function TopicBranch({
  stack,
  topic,
  dense,
  expanded,
  onToggle,
  onNavigate,
}: {
  stack: CatalogStack
  topic: CatalogTopic
  dense: boolean
  expanded: boolean
  onToggle: (key: string) => void
  onNavigate?: () => void
}) {
  const { t } = useTranslation()
  const key = topicKey(stack.slug, topic.slug)
  const label = t(topic.labelKey)

  return (
    <>
      <BranchRow
        to={getQuizPath(stack.slug, topic.slug)}
        label={label}
        depth={3}
        expanded={expanded}
        toggleLabel={t(expanded ? 'catalog.collapse' : 'catalog.expand', { name: label })}
        onToggle={() => onToggle(key)}
        onNavigate={onNavigate}
      />
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <List component="div" disablePadding dense={dense}>
          {topic.levels.map((level) => (
            <LevelLink
              key={level}
              stack={stack.slug}
              topic={topic.slug}
              level={level}
              onNavigate={onNavigate}
            />
          ))}
        </List>
      </Collapse>
    </>
  )
}

function BranchRow({
  to,
  label,
  depth,
  expanded,
  toggleLabel,
  onToggle,
  onNavigate,
}: {
  to: string
  label: string
  depth: number
  expanded: boolean
  toggleLabel: string
  onToggle: () => void
  onNavigate?: () => void
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <ListItemButton
        component={NavLink}
        to={to}
        end
        onClick={onNavigate}
        sx={{
          flex: 1,
          pl: depth,
          '&.active': {
            bgcolor: 'transparent',
            boxShadow: (theme) => `inset 2px 0 0 ${theme.palette.text.primary}`,
            '& .MuiListItemText-primary': { fontWeight: 600 },
          },
        }}
      >
        <ListItemText primary={label} />
      </ListItemButton>
      <IconButton
        size="small"
        aria-expanded={expanded}
        aria-label={toggleLabel}
        onClick={onToggle}
        sx={{ mr: 0.5 }}
      >
        {expanded ? <ExpandLess /> : <ExpandMore />}
      </IconButton>
    </Box>
  )
}

function LevelLink({
  stack,
  topic,
  level,
  onNavigate,
}: {
  stack: CatalogStack['slug']
  topic: string
  level: PackLevel
  onNavigate?: () => void
}) {
  const { t } = useTranslation()

  return (
    <ListItemButton
      component={NavLink}
      to={getQuizPath(stack, topic, level)}
      onClick={onNavigate}
      sx={{
        pl: 5,
        '&.active': {
          bgcolor: 'transparent',
          boxShadow: (theme) => `inset 2px 0 0 ${theme.palette.text.primary}`,
          '& .MuiListItemText-primary': { fontWeight: 600 },
        },
      }}
    >
      <ListItemText primary={t(`catalog.levels.${level}`)} />
    </ListItemButton>
  )
}
