'use strict';

var fs = require('fs');
var path = require('path');
var clieModel = require('../../../models/clie.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    if(req.query.isIns){
      clieModel.getClies(1, function(err, result) {
        if(result.length > 0) {
          res.end('{\"err\":false,\"errMsg\":\"\",\"InstallFile\":\"' + result[0].filePath + '\",\"upTime\":\"' + result[0].upTime + '\"}');
        }
        else {
          res.end('{\"err\":false,\"errMsg\":\"\",\"InstallFile\":\"\",\"upTime\":\"\"}');
        }
      });
    }
    else if (req.query.isVer){
      clieModel.getClies(2, function(err, result) {
        if (result.length > 0){
          res.end('{\"err\":false,\"errMsg\":\"\",\"WMBBFile\":\"' + result[0].filePath + '\",\"version\":\"' + result[0].version +
            '\",\"upTime\":\"' + result[0].upTime + '\"}');
        }
        else {
          res.end('{\"err\":false,\"errMsg\":\"\",\"WMBBFile\":\"\",\"version\":\"\",\"upTime\":\"\"}');
        }
      });
    }
  });

  //新建
  router.post('/', function (req, res) {
    var wmbbFile = '';
    if(req.body.isIns){
      wmbbFile = path.join(__dirname, '../../../public/client/')+ path.basename(req.files.InstallFile.name);
      fs.rename(req.files.InstallFile.path, wmbbFile, function(err) {
        wmbbFile = '/client/' + path.basename(req.files.InstallFile.name);
        clieModel.newClie(1, wmbbFile, req.body.version, function(err, result) {
          if (result.affectedRows) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"clies\":' + result.insertId + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      });
    }
    else if (req.body.isVer){
      wmbbFile = path.join(__dirname, '../../../public/patch/')+ req.body.version + path.extname(req.files.WMBBFile.name);
      fs.rename(req.files.WMBBFile.path, wmbbFile, function(err) {
        wmbbFile = '/patch/' + req.body.version + path.extname(req.files.WMBBFile.name);
        clieModel.newClie(2, wmbbFile, req.body.version, function(err, result) {
          if (result.affectedRows) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"clies\":' + result.insertId + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      });
    }
  });
};