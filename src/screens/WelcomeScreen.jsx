import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop, G } from 'react-native-svg';
import { fonts } from '../theme';
import { Icon } from '../components/Artwork';

function GoogleMark() {
  return <Svg width={21} height={21} viewBox="0 0 48 48"><G>
    <Path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15z"/>
    <Path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.6-4.5l-6.7-5.1c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.7v5.3A20 20 0 0 0 24 44z"/>
    <Path fill="#FBBC05" d="M12.6 27.9a12.4 12.4 0 0 1 0-7.8v-5.3H5.7a20 20 0 0 0 0 18.4z"/>
    <Path fill="#EA4335" d="M24 11.7c3 0 5.7 1 7.8 3.1l5.9-5.8A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.7 14.8l6.9 5.3c1.6-4.8 6.1-8.4 11.4-8.4z"/>
  </G></Svg>;
}

export function WelcomeScreen({ onEmail }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const legal = (name) => Alert.alert(name, 'This document is unavailable in the preview.');
  return <View style={styles.root}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs><LinearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0.37" stopColor="#ffffff"/><Stop offset="0.46" stopColor="#e0efff"/>
          <Stop offset="0.54" stopColor="#96c6ff"/><Stop offset="0.64" stopColor="#338df4"/>
          <Stop offset="0.78" stopColor="#0074ee"/><Stop offset="1" stopColor="#0062cd"/>
        </LinearGradient></Defs>
        <Rect width="100%" height="100%" fill="url(#sky)"/>
      </Svg>
    </View>
    <ScrollView contentContainerStyle={[styles.content,{ paddingTop:insets.top + 24, paddingBottom:Math.max(insets.bottom + 16,height * 0.095) }]}>
      <View style={styles.column}>
        <View style={styles.copy}>
          <View style={styles.logo}><Svg width={38} height={36} viewBox="0 0 38 36">
            <Path fill="#007AFF" d="M8 1h13l16 17-16 17H8l16-17zM0 9h9l9 9-9 9H0l8-9z"/>
          </Svg></View>
          <Text style={styles.title}>{'Your Workday,\nSimplified'}</Text>
          <Text style={styles.description}>Fast attendance, instant leave approvals, and seamless team updates—all in one place.</Text>
        </View>
        <Pressable accessibilityRole="button" style={[styles.button,styles.google]} onPress={() => Alert.alert('Google sign-in', 'Google sign-in is unavailable in the preview.', [{text:'Close'}, {text:'Continue with email',onPress:onEmail}])}>
          <GoogleMark/><Text style={styles.buttonText}>Continue with Google</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={[styles.button,styles.email]} onPress={onEmail}>
          <Icon name="email_outline" size={21} color="white"/><Text style={[styles.buttonText,styles.white]}>Continue with email</Text>
        </Pressable>
        <Text style={styles.footer}>By signing in, you agree to our <Text accessibilityRole="link" style={styles.link} onPress={()=>legal('Terms')}>Terms</Text> and <Text accessibilityRole="link" style={styles.link} onPress={()=>legal('Privacy Policy')}>Privacy Policy</Text>.</Text>
      </View>
    </ScrollView>
  </View>;
}
const styles = StyleSheet.create({
  root:{flex:1,backgroundColor:'white'},content:{flexGrow:1,justifyContent:'flex-end',alignItems:'center',paddingHorizontal:'8.5%'},
  column:{width:'100%',maxWidth:440},copy:{paddingHorizontal:8,marginBottom:28},
  logo:{width:56,height:56,borderRadius:14,backgroundColor:'white',alignItems:'center',justifyContent:'center'},
  title:{fontFamily:fonts.semibold,fontSize:20,lineHeight:31,color:'white',marginTop:9},
  description:{fontFamily:fonts.regular,fontSize:13,lineHeight:16,color:'white',marginTop:7,maxWidth:310},
  button:{minHeight:49,borderRadius:28,padding:10,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},
  google:{backgroundColor:'white'},email:{marginTop:15,backgroundColor:'rgba(255,255,255,0.2)',borderWidth:StyleSheet.hairlineWidth,borderColor:'#b5dcff'},
  buttonText:{fontFamily:fonts.medium,fontSize:14,color:'#101010'},white:{color:'white'},
  footer:{marginTop:21,fontFamily:fonts.regular,fontSize:11,lineHeight:16,textAlign:'center',color:'white'},
  link:{fontFamily:fonts.semibold,textDecorationLine:'underline'}
});
