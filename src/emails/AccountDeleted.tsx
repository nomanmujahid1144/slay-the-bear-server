import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import * as React from 'react';
import config from '../config';

interface AccountDeletedProps {
  username: string;
  stripeSubscriptionCancelled?: boolean;
  hasActiveIapSubscription?: boolean;
  iapPlatform?: string | null;
}

export const AccountDeleted = ({
  username,
  stripeSubscriptionCancelled = false,
  hasActiveIapSubscription = false,
  iapPlatform = null,
}: AccountDeletedProps) => {
  const storeName = iapPlatform === 'android' ? 'Google Play' : 'App Store';

  return (
    <Html>
      <Head />
      <Preview>Slaythebear - Your Account Has Been Deleted</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img
            src={`${config.FRONTEND_URL}/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flogo.72b4bc1d.png&w=256&q=75`}
            width="40"
            height="33"
            alt="slaythebear"
          />
          <Section>
            <Text style={text}>Hi {username},</Text>
            <Text style={text}>
              This email confirms that your Slaythebear account and all of the data linked to it
              have been permanently deleted. This cannot be undone.
            </Text>
            {stripeSubscriptionCancelled && (
              <Text style={text}>
                Your subscription has been canceled and you will not be charged again.
              </Text>
            )}
            {hasActiveIapSubscription && (
              <Text style={text}>
                Important: deleting your account does not cancel your {storeName} subscription.
                Please cancel it in your {storeName} settings to avoid being charged again.
              </Text>
            )}
            <Text style={text}>
              If you did NOT request this, please contact our support team immediately.
            </Text>
            <Text style={text}>
              You are welcome to create a new account with Slaythebear at any time.
            </Text>
            <Text style={text}>Thank you for being part of Slaythebear.</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const main = {
  backgroundColor: '#f6f9fc',
  padding: '10px 0',
};

const container = {
  backgroundColor: '#ffffff',
  border: '1px solid #f0f0f0',
  padding: '45px',
};

const text = {
  fontSize: '16px',
  fontFamily:
    "'Open Sans', 'HelveticaNeue-Light', 'Helvetica Neue Light', 'Helvetica Neue', Helvetica, Arial, 'Lucida Grande', sans-serif",
  fontWeight: '300',
  color: '#404040',
  lineHeight: '26px',
};