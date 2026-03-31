'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表（询盘）
module.exports.getEnqus = function(callback) {
  mysql_query('SELECT td.compAlia, te.servName, tf.portName depaPort, tg.portName destPort FROM wm_enqu ta ' +
    'INNER JOIN (SELECT MAX(enqu) enqu FROM wm_enqu WHERE comp > 0 GROUP BY comp) tb ON ta.enqu = tb.enqu ' +
    'LEFT JOIN wm_user tc ON ta.enquer = tc.`user` ' +
    'LEFT JOIN wm_comp td ON tc.comp = td.comp ' +
    'LEFT JOIN wm_serv te ON ta.serv = te.serv ' +
    'LEFT JOIN wm_port tf ON ta.depaPort = tf.`port` ' +
    'LEFT JOIN wm_port tg ON ta.destPort = tg.`port` ' +
    'ORDER BY ta.enqu DESC LIMIT 5;', [], callback);
};

//列表（咨询）
module.exports.getConss = function(callback) {
  mysql_query('SELECT td.compAlia, te.servName, tg.`name` servOptiName, tf.portName FROM wm_cons ta ' +
    'INNER JOIN (SELECT MAX(cons) cons FROM wm_cons WHERE comp > 0 GROUP BY comp) tb ON ta.cons = tb.cons ' +
    'LEFT JOIN wm_user tc ON ta.conser = tc.`user` ' +
    'LEFT JOIN wm_comp td ON tc.comp = td.comp ' +
    'LEFT JOIN wm_serv te ON ta.serv = te.serv ' +
    'LEFT JOIN wm_port tf ON ta.`port` = tf.`port` ' +
    'LEFT JOIN wm_servOpti tg ON ta.servOpti = tg.servOpti ' +
    'ORDER BY ta.cons DESC LIMIT 5;', [], callback);
};

//列表（服务）
module.exports.getServDisps = function(callback) {
  mysql_query('SELECT td.compAlia, te.servName, tf.`name` servOptiName, tg.portName  FROM wm_servDisp ta ' +
    'INNER JOIN (' +
    'SELECT MAX(ta.servDisp) servDisp FROM wm_servDisp ta ' +
    'LEFT JOIN wm_user tb ON ta.resUser = tb.user WHERE tb.comp > 0 GROUP BY servDisp' +
    ') tb ON ta.servDisp = tb.servDisp ' +
    'LEFT JOIN wm_user tc ON ta.resUser = tc.user ' +
    'LEFT JOIN wm_comp td ON tc.comp = td.comp ' +
    'LEFT JOIN wm_serv te ON ta.serv = te.serv ' +
    'LEFT JOIN wm_servOpti tf ON ta.servOpti = tf.servOpti ' +
    'LEFT JOIN wm_port tg ON ta.port = tg.port ' +
    'ORDER BY ta.servDisp DESC LIMIT 5;', [], callback);
};

//列表（舱位）
module.exports.getCabDisps = function(callback) {
  mysql_query('SELECT td.compAlia, td.EcompName, te.servName, tf.portName depaPort, tg.portName destPort FROM wm_cabDisp ta ' +
    'INNER JOIN (' +
      'SELECT MAX(ta.cabDisp) cabDisp FROM wm_cabDisp ta ' +
      'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` WHERE tb.comp > 0 GROUP BY comp ' +
    ') tb ON ta.cabDisp = tb.cabDisp ' +
    'LEFT JOIN wm_user tc ON ta.resUser = tc.`user` ' +
    'LEFT JOIN wm_comp td ON tc.comp = td.comp ' +
    'LEFT JOIN wm_serv te ON ta.serv = te.serv ' +
    'LEFT JOIN wm_port tf ON ta.depaPort = tf.`port` ' +
    'LEFT JOIN wm_port tg ON ta.destPort = tg.`port` ' +
    'ORDER BY ta.cabDisp DESC LIMIT 5;', [], callback);
};

//列表（优势）
module.exports.getAdvas = function(callback) {
  mysql_query('SELECT tc.servName, td.carrName, ifNull(te.portName, te1.lineName) depaPort, ifNull(tf.portName, tf1.lineName) destPort, ' +
    'ta.advaType, IFNULL(th.compAlia,tg.compAlia) compAlia FROM wm_advantage ta ' +
    'INNER JOIN (SELECT MAX(advantage) advantage FROM wm_advantage WHERE comp > 0 GROUP BY comp) tb ON ta.advantage = tb.advantage ' +
    'LEFT JOIN wm_serv tc ON ta.serv = tc.serv ' +
    'LEFT JOIN wm_carr td ON ta.carr = td.carr ' +
    'LEFT JOIN wm_line AS te1 ON ta.depaLine = te1.line '+
    'LEFT JOIN wm_port te ON ta.depaPort = te.`port` ' +
    'LEFT JOIN wm_line AS tf1 ON ta.destLine = tf1.line '+
    'LEFT JOIN wm_port tf ON ta.destPort = tf.`port` ' +
    'LEFT JOIN wm_user tg ON ta.`user` = tg.`user` ' +
    'LEFT JOIN wm_comp th ON tg.comp = th.comp ' +
    'ORDER BY ta.advantage DESC LIMIT 5;', [], callback);
};

//列表（服务）
module.exports.getConts = function(callback) {
  mysql_query('SELECT tc.servName, td.`name` servOptiName, te.portName, IFNULL(th.compAlia,tg.compAlia) compAlia FROM wm_cont ta ' +
    'INNER JOIN (SELECT MAX(cont) cont FROM wm_cont WHERE comp > 0 GROUP BY comp) tb ON ta.cont = tb.cont ' +
    'LEFT JOIN wm_serv tc ON ta.serv = tc.serv ' +
    'LEFT JOIN wm_servOpti td ON ta.servOpti = td.servOpti ' +
    'LEFT JOIN wm_port te ON ta.`port` = te.`port` ' +
    'LEFT JOIN wm_user tg ON ta.`user` = tg.`user` ' +
    'LEFT JOIN wm_comp th ON tg.comp = th.comp ' +
    'ORDER BY ta.cont DESC LIMIT 5;', [], callback);
};

