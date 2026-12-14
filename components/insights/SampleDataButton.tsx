import React from 'react';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';
import { useApp } from '../../hooks/useApp';
import { hasSample, sampleEntries, withoutSample } from '../../services/sample';

/** "Try with sample data" / "Remove sample data". Sample data is never added without this button. */
const SampleDataButton: React.FC = () => {
  const { data, setEntries } = useApp();
  const toast = useToast();
  if (hasSample(data.entries)) {
    return <Button variant="secondary" onClick={() => { setEntries(withoutSample); toast('Sample data removed.'); }}>Remove sample data</Button>;
  }
  return <Button variant="secondary" onClick={() => { setEntries(es => [...es, ...sampleEntries()].sort((a, b) => b.date.localeCompare(a.date))); toast('Added three weeks of sample data. Remove it any time.'); }}>Try with sample data</Button>;
};

export default SampleDataButton;
