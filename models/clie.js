'use strict';

var mysql_query = require('../mysql/mysql_query');

//获取版本
module.exports.getClies = function(fileType, callback) {
  mysql_query('SELECT clies, filePath, `version`, upTime FROM wm_clies WHERE fileType = ? ORDER BY clies DESC LIMIT 1;',
    [fileType], callback);
};


//新建
module.exports.newClie = function(fileType, filePath, version, callback) {
  mysql_query('INSERT INTO wm_clies (fileType, filePath, `version`, upTime) VALUES (?, ?, ?, NOW());',
    [fileType, filePath, version], callback);
};
