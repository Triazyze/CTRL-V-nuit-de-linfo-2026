import { Link } from 'react-router-dom';
import InfoPage, { InfoPanel, infoLinkClass } from '../../components/InfoPage';
import { legalInfo } from '../../legal-info';

export default function Confidentialite() {
  return (
    <InfoPage title="Politique de confidentialité" label="Les archives du musée">
      <InfoPanel title="Responsable du traitement">
        <p>
          {legalInfo.publisherName}, éditeur du site {legalInfo.siteName}. Contact :{' '}
          {legalInfo.publisherEmail}. Voir aussi les <Link className={infoLinkClass} to="/mentions-legales">mentions légales</Link>.
        </p>
      </InfoPanel>

      <InfoPanel title="Données collectées">
        <p>
          Ce site ne demande aucune information personnelle (pas de compte, pas de formulaire) et
          n'utilise ni cookie, ni outil de mesure d'audience, ni service publicitaire.
        </p>
      </InfoPanel>

      <InfoPanel title="Journaux techniques">
        <p>
          Comme tout serveur web, l'hébergement enregistre des journaux techniques (adresse IP,
          date et heure, page demandée) nécessaires au fonctionnement et à la sécurité du service.
          Ces journaux ne sont pas utilisés à d'autres fins et sont conservés pour une durée
          limitée.
        </p>
      </InfoPanel>

      <InfoPanel title="Contributeurs et GitHub">
        <p>
          La page <Link className={infoLinkClass} to="/a-propos">À propos</Link> affiche la liste des contributeurs du projet : leurs noms et photos de
          profil sont chargés depuis l'API publique de GitHub (github.com), ce qui transmet votre
          adresse IP à GitHub.
        </p>
      </InfoPanel>

      <InfoPanel title="Hébergement">
        <p>Les données sont hébergées par {legalInfo.hostName} ({legalInfo.hostAddress}).</p>
      </InfoPanel>

      <InfoPanel title="Vos droits">
        <p>
          Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement,
          d'opposition et de limitation du traitement de vos données. Pour les exercer, écrivez à{' '}
          {legalInfo.publisherEmail}. En cas de désaccord, vous pouvez introduire une réclamation
          auprès de la CNIL (cnil.fr).
        </p>
      </InfoPanel>
    </InfoPage>
  );
}
