import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { ChevronLeft } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import client from '../src/api/axios/client';
import Header from '../src/components/shared/Header';
import useTheme from '../src/hooks/useTheme';
import AITransitionOverlay from '../src/modules/try-on/components/AITransitionOverlay';

export default function AvatarViewerScreen() {
  const router = useRouter();
  const { avatarUrl, bodyType: initialBodyType, data, action } = useLocalSearchParams();
  const { colors } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [fetchedAvatarUrl, setFetchedAvatarUrl] = useState<string | null>(null);
  const [bodyType, setBodyType] = useState<string>(initialBodyType as string || 'Average');

  useEffect(() => {
    async function loadAvatar() {
      try {
        if (action === 'generate' && data) {
          // Generate new avatar
          let result: any = {};
          try {
            if (typeof data === 'string') result = JSON.parse(data);
          } catch(e) {}
          
          const raw = result.raw_measurements || result.measurements || {};
          const bType = result.body_type || 'Average';
          setBodyType(bType);

          const payload = {
            user_id: 'user_demo_123',
            height_cm: raw.height || 0.0,
            measurements: raw,
            body_type: bType
          };

          const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest2?.extra?.expoGo?.debuggerHost || '';
          const host = debuggerHost.split(':')[0] || (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');
          const API_URL = `http://${host}:8001/api/v1/avatar/generate`;
          
          const response = await client.post(API_URL, payload);
          const avatarData = response.data;
          
          try {
            await client.post('/chat/profile/avatar', {
              avatar_id: avatarData.avatar_id,
              avatar_url: avatarData.avatar_url,
              version: avatarData.version,
              body_type: avatarData.body_type,
              generated_at: avatarData.generated_at,
            });
          } catch (dbErr) {
            console.log('Avatar DB save failed:', dbErr);
          }
          
          setFetchedAvatarUrl(avatarData.avatar_url);

        } else if (avatarUrl === 'fetch_from_db' || !avatarUrl) {
          // Fetch existing
          const response = await client.get('/chat/profile/avatar');
          if (response.data && response.data.avatar_profile) {
            setFetchedAvatarUrl(response.data.avatar_profile.avatar_url);
            setBodyType(response.data.avatar_profile.body_type || bodyType);
          } else {
            throw new Error('Avatar not found');
          }
        } else {
          // Fallback direct URL
          setFetchedAvatarUrl(avatarUrl as string);
        }
      } catch (e) {
        console.error('Failed to load/generate avatar:', e);
        Alert.alert('Error', 'Failed to initialize 3D avatar.');
        setIsLoading(false);
      }
    }
    loadAvatar();
  }, [avatarUrl, action, data]);

  const THREE_JS_VIEWER_HTML = fetchedAvatarUrl ? `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <style>
            body { margin: 0; overflow: hidden; background-color: #FAFAFA; }
            #container { width: 100vw; height: 100vh; }
            .loading { 
              position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
              font-family: -apple-system, system-ui, sans-serif;
              color: #666; font-size: 16px; font-weight: 500;
            }
        </style>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
    </head>
    <body>
        <div id="loading" class="loading">Loading 3D Model...</div>
        <div id="container"></div>

        <script>
            let scene, camera, renderer, controls;

            function init() {
                const container = document.getElementById('container');
                scene = new THREE.Scene();
                scene.background = new THREE.Color('#FAFAFA');

                camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
                camera.position.set(0, 1.2, 3);

                renderer = new THREE.WebGLRenderer({ antialias: true });
                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.setPixelRatio(window.devicePixelRatio);
                renderer.outputEncoding = THREE.sRGBEncoding;
                container.appendChild(renderer.domElement);

                const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
                scene.add(ambientLight);
                
                const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
                directionalLight.position.set(2, 2, 2);
                scene.add(directionalLight);

                const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
                backLight.position.set(-2, 2, -2);
                scene.add(backLight);

                controls = new THREE.OrbitControls(camera, renderer.domElement);
                controls.enableDamping = true;
                controls.dampingFactor = 0.05;
                controls.target.set(0, 0.9, 0);

                const loader = new THREE.GLTFLoader();
                loader.load(
                    '${fetchedAvatarUrl}',
                    function (gltf) {
                        document.getElementById('loading').style.display = 'none';
                        const model = gltf.scene;
                        
                        const box = new THREE.Box3().setFromObject(model);
                        const center = box.getCenter(new THREE.Vector3());
                        model.position.x += (model.position.x - center.x);
                        model.position.y += (model.position.y - center.y) + 0.9;
                        model.position.z += (model.position.z - center.z);
                        
                        scene.add(model);
                        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'loaded' }));
                    },
                    function (xhr) {},
                    function (error) {
                        console.error('An error happened', error);
                        document.getElementById('loading').innerText = 'Failed to load model.';
                        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', error: error.message }));
                    }
                );

                window.addEventListener('resize', onWindowResize, false);
                animate();
            }

            function onWindowResize() {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            }

            function animate() {
                requestAnimationFrame(animate);
                controls.update();
                renderer.render(scene, camera);
            }

            init();
        </script>
    </body>
    </html>
  ` : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header 
        title="Your 3D Avatar" 
        onBackPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.navigate('/measurement-details');
          }
        }}
      />
      <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
      
      <AITransitionOverlay 
        visible={isLoading} 
        steps={[
          'Initializing 3D workspace...',
          'Stitching measurements...',
          'Generating body topology...',
          'Refining 3D digital profile...',
          'Finalizing avatar...',
        ]}
      />

      {fetchedAvatarUrl && (
        <>
          <WebView
            key={fetchedAvatarUrl}
            source={{ html: THREE_JS_VIEWER_HTML || '<html><body style="background:#FAFAFA;"><script>window.ReactNativeWebView.postMessage(JSON.stringify({ type: "loaded" }));</script></body></html>' }}
            style={styles.webview}
            onMessage={(event) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'loaded' || data.type === 'error') {
                  setIsLoading(false);
                }
              } catch (e) {}
            }}
            originWhitelist={['*']}
            mixedContentMode="always"
          />
          
          {bodyType && (
            <View style={styles.badgeContainer}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Body Type: {bodyType}</Text>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  headerSeparator: {
    height: 1,
    width: '90%',
    alignSelf: 'center',
    marginBottom: 8,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  badgeContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
    pointerEvents: 'none',
  },
  badge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  }
});
