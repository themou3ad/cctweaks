export function renderTemplate(template, vars = {}) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return vars[key] ?? `{{${key}}}`;
  });
}

export function getTemplateVars(stdinData = {}) {
  const now = new Date();
  return {
    date: now.toLocaleDateString(),
    time: now.toLocaleTimeString(),
    day: now.toLocaleDateString('en', { weekday: 'long' }),
    project: stdinData?.workspace?.project_dir?.split('/').pop() ?? '',
    model: stdinData?.model?.display_name ?? 'Claude',
    version: stdinData?.version ?? '',
  };
}
