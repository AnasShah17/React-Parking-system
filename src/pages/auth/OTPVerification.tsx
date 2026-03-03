import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const OTPVerification = () => {
  const [otp, setOtp] = useState('');
  const { verifyOTP, pendingEmail, isLoading } = useAuth();
  const navigate = useNavigate();

  if (!pendingEmail) {
    navigate('/login');
    return null;
  }

  const handleVerify = async () => {
    const success = await verifyOTP(otp);
    if (success) {
      navigate('/user/dashboard');
    } else if (!pendingEmail) {
      navigate('/login'); // blocked
    }
    setOtp('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card className="w-full max-w-md glass-card">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">OTP Verification</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter the 6-digit code sent to <span className="text-primary">{pendingEmail}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={setOtp} disabled={isLoading}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <Button className="w-full" onClick={handleVerify} disabled={otp.length !== 6 || isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Verify OTP
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              3 wrong attempts will block this email for 30 minutes
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default OTPVerification;
