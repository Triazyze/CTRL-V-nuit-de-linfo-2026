import { Link } from 'react-router-dom';
import { InfoPanel, infoLinkClass } from '../../components/InfoPage';
import InfoPage from '../../components/InfoPage';
import SiteInfo from '../../components/SiteInfo';

export default function APropos() {
  return (
    <InfoPage title="À propos" label="Les archives du musée">
      <InfoPanel title="Le projet">
        <p>Un musée pour découvrir quatre inventions à travers quatre époques imaginaires, de 2026 à 2046.</p>
        <SiteInfo />
      </InfoPanel>
      <InfoPanel title="À consulter">
        <p>
          Voir aussi les <Link className={infoLinkClass} to="/mentions-legales">mentions légales</Link> et la{' '}
          <Link className={infoLinkClass} to="/confidentialite">politique de confidentialité</Link>.
        </p>
      </InfoPanel>
    </InfoPage>
  );
}
