import { Link } from 'react-router-dom';
import InfoPage, { InfoPanel, infoLinkClass } from '../../components/InfoPage';
import { legalInfo } from '../../legal-info';

export default function MentionsLegales() {
  return (
    <InfoPage title="Mentions légales" label="Les archives du musée">
      <InfoPanel title="Éditeur du site">
        <p>
          Le site {legalInfo.siteName} est édité par {legalInfo.publisherName}, à titre non
          professionnel, dans le cadre de la Nuit de l'info 2026.
        </p>
        <p>Adresse du site : {legalInfo.siteUrl}</p>
        <p>Contact : {legalInfo.publisherEmail}</p>
        <p>
          Pour en savoir plus sur le projet et ses contributeurs : <Link className={infoLinkClass} to="/a-propos">À propos</Link>.
        </p>
      </InfoPanel>

      <InfoPanel title="Hébergeur">
        <p>Le site est hébergé par {legalInfo.hostName}, {legalInfo.hostAddress}.</p>
        <p>{legalInfo.hostRcs} · Téléphone : {legalInfo.hostPhone}</p>
      </InfoPanel>

      <InfoPanel title="Propriété intellectuelle">
        <p>
          Les contenus de ce site (textes, images, code, logos) sont protégés par le droit
          d'auteur. Toute reproduction sans autorisation de leurs auteurs est interdite, sauf
          mention contraire.
        </p>
      </InfoPanel>

      <InfoPanel title="Responsabilité">
        <p>
          Ce site est réalisé dans le cadre d'un événement et peut contenir des erreurs ou être
          indisponible à tout moment. L'éditeur ne peut être tenu responsable d'un usage des
          informations qu'il contient.
        </p>
      </InfoPanel>

      <InfoPanel title="Données personnelles">
        <p>Voir la <Link className={infoLinkClass} to="/confidentialite">politique de confidentialité</Link>.</p>
      </InfoPanel>
    </InfoPage>
  );
}
