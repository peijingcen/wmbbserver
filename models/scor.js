'use strict';

var mysql_query = require('../mysql/mysql_query');

//回盘详情
module.exports.getRepl = function(repl, callback) {
  mysql_query('SELECT ta.carr, ta.repler, tb.serv, tc.servType, tb.depaPort, tb.destPort FROM wm_repl ta ' +
    'INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu LEFT JOIN wm_serv tc ON tb.serv = tc.serv ' +
    'WHERE ta.repl = ?;', [repl], callback);
};

//分数详情
module.exports.getReplScor = function(repler, serv, depaPort, carr, destPort, callback) {
  mysql_query('SELECT ROUND(AVG(ta.scor),1) scor, COUNT(ta.repler) allRepl, SUM(IF(ta.replStat IN (30,40),1,0)) winRepl, ' +
    'SUM(IF(ta.scorTime IS NOT NULL,1,0)) scorNum FROM wm_repl ta INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu ' +
    'LEFT JOIN wm_serv tc ON tb.serv = tc.serv WHERE ta.repler = ? ' +
    'AND tb.serv = ? AND tb.depaPort = ? AND ((tc.servType = 1 AND ta.carr = ? AND tb.destPort = ?) OR tc.servType = 3);',
    [repler, serv, depaPort, carr, destPort], function (err, resScor) {
      mysql_query('SELECT ta.scor, ta.scorDet, ta.scorTime FROM wm_repl ta INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu ' +
        'LEFT JOIN wm_serv tc ON tb.serv = tc.serv WHERE ta.scorTime IS NOT NULL AND ta.repler = ? ' +
        'AND tb.serv = ? AND tb.depaPort = ? AND ((tc.servType = 1 AND ta.carr = ? AND tb.destPort = ?) OR tc.servType = 3) ' +
        'ORDER BY ta.scorTime DESC LIMIT 100;',
        [repler, serv, depaPort, carr, destPort], function (err, resScors) {
          callback(err, {scor:resScor[0].scor, allRepl:resScor[0].allRepl, winRepl:resScor[0].winRepl, scorNum:resScor[0].scorNum,
            scors:resScors});
        });
    });
};

//分数详情 承运商
module.exports.getReplScorCarr = function(serv, depaPort, carr, destPort, callback) {
  mysql_query('SELECT ROUND(AVG(ta.carrScor),1) scor, COUNT(ta.repler) allRepl, SUM(IF(ta.replStat IN (30,40),1,0)) winRepl, ' +
    'SUM(IF(ta.carrScorTime IS NOT NULL,1,0)) scorNum FROM wm_repl ta INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu ' +
    'LEFT JOIN wm_serv tc ON tb.serv = tc.serv WHERE tb.serv = ? AND tb.depaPort = ? ' +
    'AND ta.carr = ? AND tb.destPort = ?;',
    [serv, depaPort, carr, destPort], function (err, resScor) {
      mysql_query('SELECT ta.carrScor, ta.carrScorDet, ta.carrScorTime FROM wm_repl ta INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu ' +
        'LEFT JOIN wm_serv tc ON tb.serv = tc.serv WHERE ta.carrScorTime IS NOT NULL AND tb.serv = ? AND tb.depaPort = ? ' +
        'AND ta.carr = ? AND tb.destPort = ? ORDER BY ta.scorTime DESC LIMIT 100;',
        [serv, depaPort, carr, destPort], function (err, resScors) {
          callback(err, {scor:resScor[0].scor, allRepl:resScor[0].allRepl, winRepl:resScor[0].winRepl, scorNum:resScor[0].scorNum,
            scors:resScors});
        });
    });
};

//回复详情
module.exports.getResp = function(resp, callback) {
  mysql_query('SELECT ta.resper, tb.serv, tb.servOpti, tb.`port` FROM wm_resp ta ' +
    'INNER JOIN wm_cons tb ON ta.cons = tb.cons WHERE ta.resp = ?;', [resp], callback);
};

//分数详情 回复
module.exports.getRespScor = function(resper, serv, servOpti, port, callback) {
  mysql_query('SELECT ROUND(AVG(ta.scor),1) scor, COUNT(ta.resper) allResp, SUM(IF(ta.respStat IN (30,40),1,0)) winResp, ' +
    'SUM(IF(ta.scorTime IS NOT NULL,1,0)) scorNum FROM wm_resp ta INNER JOIN wm_cons tb ON ta.cons = tb.cons ' +
    'WHERE ta.resper = ? AND tb.serv = ? AND tb.servOpti = ? AND tb.port = ?;',
    [resper, serv, servOpti, port], function (err, resScor) {
      mysql_query('SELECT ta.scor, ta.scorDet, ta.scorTime FROM wm_resp ta INNER JOIN wm_cons tb ON ta.cons = tb.cons ' +
        'WHERE ta.scorTime IS NOT NULL AND ta.resper = ? AND tb.serv = ? AND tb.servOpti = ? AND tb.port = ? ' +
        'ORDER BY ta.scorTime DESC LIMIT 100;',
        [resper, serv, servOpti, port], function (err, resScors) {
          callback(err, {scor:resScor[0].scor, allResp:resScor[0].allResp, winResp:resScor[0].winResp, scorNum:resScor[0].scorNum,
            scors:resScors});
        });
    });
};