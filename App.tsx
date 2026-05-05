import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  StatusBar,
  RefreshControl,
  Dimensions,
  Animated,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface SensorData {
  sensor1: string;
  sensor2: string;
  sensor3: string;
  sensor4: string;
  timestamp: number;
  senderIP: string;
  valid: boolean;
}

interface TrashStatus {
  isFull: boolean;
  noReading: boolean;
  lastReading: number;
  trashType: string;
  threshold: number;
  lastUpdateTime: number;
}

const BOARD_OFFLINE_THRESHOLD = 20;

// Animated Intro Component
const TrashSwirlingIntro: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const trashItems = [
    { icon: '🍾', x: 50, y: 100, delay: 0 },
    { icon: '📄', x: 300, y: 150, delay: 100 },
    { icon: '🥫', x: 150, y: 80, delay: 200 },
    { icon: '🧃', x: 250, y: 300, delay: 150 },
    { icon: '📰', x: 100, y: 400, delay: 250 },
    { icon: '🥤', x: 320, y: 250, delay: 50 },
    { icon: '📦', x: 180, y: 500, delay: 300 },
    { icon: '🍫', x: 280, y: 180, delay: 180 },
  ];

  const animatedValues = useRef(
    trashItems.map(() => ({
      position: new Animated.ValueXY({ x: 0, y: 0 }),
      scale: new Animated.Value(1),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(1),
    }))
  ).current;

  const glowAnim = useRef(new Animated.Value(0)).current;
  const recycleAnim = useRef(new Animated.Value(0)).current;
  const plantAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const ecoFirstAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Phase 1: Trash items appear and swirl
    const swirlingAnimations = animatedValues.map((anim, index) => {
      const item = trashItems[index];
      const centerX = width / 2 - 20;
      const centerY = height / 2 - 20;
      
      return Animated.sequence([
        Animated.delay(item.delay),
        Animated.parallel([
          // Move to center in a spiral
          Animated.timing(anim.position, {
            toValue: { x: centerX, y: centerY },
            duration: 1500,
            useNativeDriver: true,
          }),
          // Rotate while moving
          Animated.timing(anim.rotate, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          // Shrink
          Animated.timing(anim.scale, {
            toValue: 0.1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });

    // Phase 2: Bright glow appears
    const glowAnimation = Animated.sequence([
      Animated.delay(1200),
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]);

    // Phase 3: Recycling symbol appears
    const recycleAnimation = Animated.sequence([
      Animated.delay(1700),
      Animated.parallel([
        Animated.timing(recycleAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        // Fade out trash items
        ...animatedValues.map((anim) =>
          Animated.timing(anim.opacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          })
        ),
      ]),
    ]);

    // Phase 3.5: Show "ECO FIRST" while recycle symbol is visible
    const ecoFirstAnimation = Animated.sequence([
      Animated.delay(2100), // Show shortly after recycle appears
      Animated.timing(ecoFirstAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.delay(1200), // Hold it visible
      Animated.timing(ecoFirstAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]);

    // Phase 4: Transform to plant (after ECO FIRST fades)
    const plantAnimation = Animated.sequence([
      Animated.delay(4500),
      Animated.parallel([
        Animated.timing(plantAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(recycleAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]);

    // Phase 5: Show text
    const textAnimation = Animated.sequence([
      Animated.delay(5200),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.delay(400), // Hold for a moment
      Animated.timing(textAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]);

    // Phase 5b: Fade out plant
    const plantFadeOut = Animated.sequence([
      Animated.delay(5600),
      Animated.timing(plantAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]);

    // Run all animations
    Animated.parallel([
      ...swirlingAnimations,
      glowAnimation,
      recycleAnimation,
      plantAnimation,
      plantFadeOut,
      textAnimation,
      ecoFirstAnimation,
    ]).start();

    // Complete intro after 7 seconds
    const timer = setTimeout(() => {
      onComplete();
    }, 7000);

    return () => clearTimeout(timer);
  }, []);

  const getRotation = (rotateValue: Animated.Value) => {
    return rotateValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '720deg'],
    });
  };

  return (
    <View style={styles.introContainer}>
      {/* Swirling trash items */}
      {trashItems.map((item, index) => {
        const anim = animatedValues[index];
        return (
          <Animated.View
            key={index}
            style={[
              styles.trashItem,
              {
                left: item.x,
                top: item.y,
                opacity: anim.opacity,
                transform: [
                  { translateX: anim.position.x },
                  { translateY: anim.position.y },
                  { scale: anim.scale },
                  { rotate: getRotation(anim.rotate) },
                ],
              },
            ]}
          >
            <Text style={styles.trashIcon}>{item.icon}</Text>
          </Animated.View>
        );
      })}

      {/* Bright glow/light in center */}
      <Animated.View
        style={[
          styles.glowContainer,
          {
            opacity: glowAnim,
            transform: [
              {
                scale: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1.5],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.glow} />
      </Animated.View>

      {/* Recycling symbol */}
      <Animated.View
        style={[
          styles.recycleContainer,
          {
            opacity: recycleAnim,
            transform: [
              {
                scale: recycleAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1.2],
                }),
              },
              {
                rotate: recycleAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.recycleSymbol}>♻️</Text>
      </Animated.View>

      {/* Growing plant */}
      <Animated.View
        style={[
          styles.plantContainer,
          {
            opacity: plantAnim,
            transform: [
              {
                scale: plantAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1],
                }),
              },
              {
                translateY: plantAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.plantIcon}>🌱</Text>
      </Animated.View>

      {/* App title */}
      <Animated.View
        style={[
          styles.titleContainer,
          {
            opacity: textAnim,
            transform: [
              {
                translateY: textAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.introTitle}>Smart Trash</Text>
        <Text style={styles.introSubtitle}>Monitoring System</Text>
      </Animated.View>

      {/* ECO FIRST text - NOW CENTERED */}
      <Animated.View
        style={[
          styles.ecoFirstContainer,
          {
            left: width / 2 - 150,
            top: height / 2 - 50,
            opacity: ecoFirstAnim,
            transform: [
              {
                scale: ecoFirstAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.ecoFirstText}>ECO FIRST</Text>
        <View style={styles.ecoFirstUnderline} />
      </Animated.View>
    </View>
  );
};

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [currentData, setCurrentData] = useState<SensorData>({
    sensor1: 'US1: Waiting...',
    sensor2: 'US2: Waiting...',
    sensor3: 'US3: Waiting...',
    sensor4: 'US4: Waiting...',
    timestamp: Date.now(),
    senderIP: '0.0.0.0',
    valid: false,
  });
  const [trashStatus, setTrashStatus] = useState<TrashStatus[]>([
    { isFull: false, noReading: true, lastReading: -1, trashType: 'Paper', threshold: 15.0, lastUpdateTime: 0 },
    { isFull: false, noReading: true, lastReading: -1, trashType: 'Plastic', threshold: 20.0, lastUpdateTime: 0 },
    { isFull: false, noReading: true, lastReading: -1, trashType: 'Metal', threshold: 18.0, lastUpdateTime: 0 },
    { isFull: false, noReading: true, lastReading: -1, trashType: 'Unknown', threshold: 22.0, lastUpdateTime: 0 },
  ]);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'waiting' | 'timeout'>('waiting');
  const [boardStatus, setBoardStatus] = useState<'online' | 'offline'>('offline');
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [wifiSignal, setWifiSignal] = useState<number>(-50);
  const [pulseAnim] = useState(new Animated.Value(1));

  const colors = {
    primary: '#2E7D32',
    secondary: '#4CAF50',
    accent: '#8BC34A',
    background: '#E8F5E9',
    text: '#263238',
    warning: '#FFA000',
    danger: '#D32F2F',
    info: '#1976D2',
    disabled: '#BDBDBD',
  };

  const firebaseConfig = {
    databaseURL: "https://ml-trash-f118f-default-rtdb.asia-southeast1.firebasedatabase.app",
  };

  const checkBoardStatus = (firebaseTimestamp: number) => {
    const firebaseTimeMs = firebaseTimestamp * 1000;
    const currentTimeMs = Date.now();
    const timeSince = (currentTimeMs - firebaseTimeMs) / 1000;
    
    const newStatus = timeSince < BOARD_OFFLINE_THRESHOLD ? 'online' : 'offline';
    setBoardStatus(newStatus);
  };

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopPulse = () => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  const checkNoReading = () => {
    const now = Date.now();
    const updatedStatus = trashStatus.map(status => {
      const timeSinceUpdate = (now - status.lastUpdateTime) / 1000;
      return {
        ...status,
        noReading: timeSinceUpdate > BOARD_OFFLINE_THRESHOLD,
        isFull: timeSinceUpdate > BOARD_OFFLINE_THRESHOLD ? false : status.isFull
      };
    });
    setTrashStatus(updatedStatus);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (lastUpdate > 0) {
        checkBoardStatus(lastUpdate);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lastUpdate]);

  const fetchFirebaseData = async () => {
    try {
      const response = await fetch(`${firebaseConfig.databaseURL}/trashSystem/current.json`);
      
      if (!response.ok) throw new Error('Failed to fetch data');

      const data = await response.json();
      
      if (data) {
        const now = Date.now();
        const firebaseTimestamp = data.lastUpdate || Math.floor(now / 1000);
        
        setLastUpdate(firebaseTimestamp);
        checkBoardStatus(firebaseTimestamp);
        
        if (data.sensor1) {
          const newData: SensorData = {
            sensor1: data.sensor1.reading ? `US1: ${data.sensor1.reading}` : 'US1: No data',
            sensor2: data.sensor2.reading ? `US2: ${data.sensor2.reading}` : 'US2: No data',
            sensor3: data.sensor3.reading ? `US3: ${data.sensor3.reading}` : 'US3: No data',
            sensor4: data.sensor4.reading ? `US4: ${data.sensor4.reading}` : 'US4: No data',
            timestamp: now,
            senderIP: data.receiverIP || '192.168.1.100',
            valid: true,
          };

          const newTrashStatus = trashStatus.map((status, index) => {
            const sensorKey = `sensor${index + 1}`;
            const sensorData = data[sensorKey];
            const numericValue = sensorData?.numericValue || -1;
            
            return {
              ...status,
              lastReading: numericValue,
              noReading: numericValue < 0,
              isFull: numericValue >= 0 && numericValue <= status.threshold,
              lastUpdateTime: now
            };
          });

          setCurrentData(newData);
          setTrashStatus(newTrashStatus);
          setConnectionStatus('connected');
          setWifiSignal(data.signalStrength || -50);
        } else {
          setConnectionStatus('waiting');
        }
      } else {
        setConnectionStatus('waiting');
      }
    } catch (error) {
      setConnectionStatus('timeout');
      simulateDataReceive();
    }
  };

  const simulateDataReceive = () => {
    const now = Date.now();
    const readings = [
      Math.random() * 25 + 20,
      Math.random() * 20 + 25,
      Math.random() * 15 + 23,
      Math.random() * 20 + 27,
    ];

    const newData: SensorData = {
      sensor1: `US1: ${readings[0].toFixed(1)} cm`,
      sensor2: `US2: ${readings[1].toFixed(1)} cm`,
      sensor3: `US3: ${readings[2].toFixed(1)} cm`,
      sensor4: `US4: ${readings[3].toFixed(1)} cm`,
      timestamp: now,
      senderIP: '192.168.1.100 (DEMO)',
      valid: true,
    };

    const newTrashStatus = trashStatus.map((status, index) => ({
      ...status,
      lastReading: readings[index],
      noReading: false,
      isFull: readings[index] <= status.threshold,
      lastUpdateTime: now
    }));

    setCurrentData(newData);
    setTrashStatus(newTrashStatus);
    const simulatedTimestamp = Math.floor(now / 1000);
    setLastUpdate(simulatedTimestamp);
    checkBoardStatus(simulatedTimestamp);
  };

  const extractDistance = (sensorLine: string): string => {
    const colonPos = sensorLine.indexOf(': ');
    return colonPos >= 0 ? sensorLine.substring(colonPos + 2) : 'No data';
  };

  const formatTimeSince = (timestamp: number): string => {
    if (timestamp === 0) return 'Never';
    const seconds = Math.floor((Date.now() - timestamp * 1000) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const getAlertInfo = () => {
    const fullBins = trashStatus.filter(status => status.isFull && !status.noReading);
    const noReadingBins = trashStatus.filter(status => status.noReading);
    return {
      alertCount: fullBins.length,
      noReadingCount: noReadingBins.length,
      alertSummary: fullBins.map(bin => bin.trashType).join(', '),
      noReadingSummary: noReadingBins.map(bin => bin.trashType).join(', ')
    };
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFirebaseData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  useEffect(() => {
    const interval = setInterval(fetchFirebaseData, 5000);
    fetchFirebaseData();
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const noReadingInterval = setInterval(checkNoReading, 1000);
    return () => clearInterval(noReadingInterval);
  }, [trashStatus]);

  useEffect(() => {
    const checkConnection = () => {
      const timeSince = (Date.now() - lastUpdate * 1000) / 1000;
      if (timeSince < 10) setConnectionStatus('connected');
      else if (timeSince < 30) setConnectionStatus('timeout');
      else setConnectionStatus('waiting');
    };

    const interval = setInterval(checkConnection, 1000);
    return () => clearInterval(interval);
  }, [lastUpdate]);

  useEffect(() => {
    const { alertCount } = getAlertInfo();
    alertCount > 0 ? startPulse() : stopPulse();
  }, [trashStatus]);

  const { alertCount, noReadingCount, alertSummary, noReadingSummary } = getAlertInfo();

  if (showIntro) {
    return <TrashSwirlingIntro onComplete={() => setShowIntro(false)} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.primary} />
      
      <Animated.View style={[
        styles.header,
        { 
          backgroundColor: colors.primary,
          transform: [{ scale: pulseAnim }]
        }
      ]}>
        <Text style={styles.headerTitle}>♻️ Smart Trash Monitoring System</Text>
        <Text style={styles.headerSubtitle}>
          📶 Signal: {wifiSignal}dBm | 🕒 Last update: {formatTimeSince(lastUpdate)} | 
          Status: <Text style={{ color: boardStatus === 'online' ? colors.secondary : colors.danger }}>
            {boardStatus === 'online' ? 'Online' : 'Offline'}
          </Text>
        </Text>
      </Animated.View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={[colors.secondary]}
            tintColor={colors.secondary}
          />
        }
      >
        <View style={[
          styles.connectionBanner,
          { 
            backgroundColor: boardStatus === 'online' ? 
              (connectionStatus === 'connected' ? colors.secondary : colors.warning) :
              colors.danger
          }
        ]}>
          <Text style={styles.connectionText}>
            {boardStatus === 'online' ? 
              (connectionStatus === 'connected' ? 'Board Online - Connected to Firebase' :
               connectionStatus === 'timeout' ? 'Board Online - Firebase Connection Timeout' :
               'Board Online - Waiting for Firebase connection') :
             '⚠️ Board Offline - No data received for 20+ seconds'}
          </Text>
        </View>

        <View style={styles.sensorsSection}>
          <Text style={styles.sectionTitle}>TRASH BIN STATUS</Text>

          {trashStatus.map((status, index) => {
            const sensorReading = extractDistance(
              index === 0 ? currentData.sensor1 :
              index === 1 ? currentData.sensor2 :
              index === 2 ? currentData.sensor3 :
              currentData.sensor4
            );

            const timeSinceUpdate = (Date.now() - status.lastUpdateTime) / 1000;
            const isStale = timeSinceUpdate > BOARD_OFFLINE_THRESHOLD;

            return (
              <View 
                key={index}
                style={[
                  styles.sensorBox,
                  { 
                    borderColor: status.isFull ? colors.danger : 
                                isStale ? colors.warning : colors.secondary,
                    backgroundColor: '#FFF',
                    elevation: 2,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                  }
                ]}
              >
                <View style={styles.sensorHeader}>
                  <View style={styles.sensorLabelContainer}>
                    <Text style={styles.sensorLabel}>{status.trashType} Bin</Text>
                    <Text style={styles.sensorThreshold}>Alert threshold: {status.threshold}cm</Text>
                  </View>
                  
                  <View style={[
                    styles.statusIndicator,
                    { 
                      backgroundColor: status.isFull ? colors.danger : 
                                      isStale ? colors.warning : colors.secondary
                    }
                  ]}>
                    <Text style={styles.statusIndicatorText}>
                      {status.isFull ? 'FULL' : isStale ? 'NO READING' : 'OK'}
                    </Text>
                  </View>
                </View>

                <View style={styles.sensorDataRow}>
                  <Text style={styles.sensorReadingLabel}>Current reading:</Text>
                  <Text style={[
                    styles.sensorReadingValue,
                    { 
                      color: status.isFull ? colors.danger : 
                            isStale ? colors.warning : colors.text
                    }
                  ]}>
                    {isStale ? 'No reading for 20+ seconds' : sensorReading}
                  </Text>
                </View>

                <Text style={styles.lastUpdateText}>
                  Last update: {formatTimeSince(status.lastUpdateTime / 1000)}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.summaryContainer}>
          <View style={[
            styles.summaryCard,
            { backgroundColor: alertCount > 0 ? colors.danger : colors.secondary }
          ]}>
            <Text style={styles.summaryCardTitle}>
              {alertCount > 0 ? '🚨 Full Bins' : '✅ All Bins OK'}
            </Text>
            <Text style={styles.summaryCardValue}>
              {alertCount > 0 ? `${alertCount} bins need emptying` : 'No full bins'}
            </Text>
            {alertCount > 0 && (
              <Text style={styles.summaryCardDetail}>{alertSummary}</Text>
            )}
          </View>

          <View style={[
            styles.summaryCard,
            { backgroundColor: noReadingCount > 0 ? colors.warning : colors.secondary }
          ]}>
            <Text style={styles.summaryCardTitle}>
              {noReadingCount > 0 ? '⚠️ No Reading' : '📡 All Sensors Active'}
            </Text>
            <Text style={styles.summaryCardValue}>
              {noReadingCount > 0 ? `${noReadingCount} sensors inactive` : 'All sensors reporting'}
            </Text>
            {noReadingCount > 0 && (
              <Text style={styles.summaryCardDetail}>{noReadingSummary}</Text>
            )}
          </View>
        </View>

        <View style={styles.systemInfo}>
          <Text style={styles.systemInfoTitle}>System Information</Text>
          <View style={styles.systemInfoRow}>
            <Text style={styles.systemInfoLabel}>IP Address:</Text>
            <Text style={styles.systemInfoValue}>{currentData.senderIP}</Text>
          </View>
          <View style={styles.systemInfoRow}>
            <Text style={styles.systemInfoLabel}>Data Source:</Text>
            <Text style={[
              styles.systemInfoValue,
              { color: currentData.senderIP.includes('DEMO') ? colors.warning : colors.secondary }
            ]}>
              {currentData.senderIP.includes('DEMO') ? 'Demo Mode (Firebase offline)' : 'Firebase Realtime Database'}
            </Text>
          </View>
          <View style={styles.systemInfoRow}>
            <Text style={styles.systemInfoLabel}>Board Status:</Text>
            <Text style={[
              styles.systemInfoValue,
              { color: boardStatus === 'online' ? colors.secondary : colors.danger }
            ]}>
              {boardStatus === 'online' ? 'Online - Active' : 'Offline - No data'}
            </Text>
          </View>
          <View style={styles.systemInfoRow}>
            <Text style={styles.systemInfoLabel}>Last Refresh:</Text>
            <Text style={styles.systemInfoValue}>{formatTimeSince(lastUpdate)}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  introContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1B5E20',
    overflow: 'hidden',
  },
  trashItem: {
    position: 'absolute',
  },
  trashIcon: {
    fontSize: 40,
  },
  glowContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FFF',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 50,
    elevation: 20,
  },
  recycleContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recycleSymbol: {
    fontSize: 120,
  },
  plantContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantIcon: {
    fontSize: 120,
  },
  titleContainer: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
  },
  introTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  introSubtitle: {
    fontSize: 18,
    color: '#A5D6A7',
    textAlign: 'center',
    marginTop: 5,
  },
  ecoFirstContainer: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 1000,

  },
  ecoFirstText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#FFD700',
    letterSpacing: 8,
    textShadowColor: '#FF6F00',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginTop:350,
    marginLeft:-30,
  },
  ecoFirstUnderline: {
    width: 280,
    height: 4,
    backgroundColor: '#FFD700',
    marginTop: 10,
    borderRadius: 2,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 10,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  headerSubtitle: {
    color: '#FFF',
    fontSize: 14,
    opacity: 0.9,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 15,
  },
  connectionBanner: {
    padding: 10,
    borderRadius: 50,
    marginBottom: 15,
  },
  connectionText: {
    color: '#FFF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  sensorsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#2E7D32',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    marginLeft: 5,
  },
  sensorBox: {
    borderRadius:0,
    padding: 15,
    marginBottom: 12,
  },
  sensorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sensorLabelContainer: {
    flex: 1,
  },
  sensorLabel: {
    color: '#2e3336ff',
    fontSize: 16,
    fontWeight: '600',
  },
  sensorThreshold: {
    color: '#78909C',
    fontSize: 12,
    marginTop: 2,
  },
  statusIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  statusIndicatorText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  sensorDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  sensorReadingLabel: {
    color: '#78909C',
    fontSize: 14,
    marginRight: 5,
  },
  sensorReadingValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  lastUpdateText: {
    color: '#78909C',
    fontSize: 11,
    fontStyle: 'italic',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  summaryCard: {
    width: '48%',
    borderRadius: 10,
    padding: 15,
    elevation: 2,
  },
  summaryCardTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  summaryCardValue: {
    color: '#FFF',
    fontSize: 14,
    marginBottom: 5,
  },
  summaryCardDetail: {
    color: '#FFF',
    fontSize: 12,
    opacity: 0.9,
  },
  systemInfo: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  systemInfoTitle: {
    color: '#2E7D32',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  systemInfoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  systemInfoLabel: {
    color: '#78909C',
    fontSize: 14,
    width: 100,
  },
  systemInfoValue: {
    color: '#263238',
    fontSize: 14,
    flex: 1,
  },
});

export default App;